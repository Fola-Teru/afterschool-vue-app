const serverUrl = 'https://m00999082-after-school.onrender.com';

new Vue({
  el: '#app',
  data: {
    lessons: [],
    teachers: [],
    selectedTeacher: '',
    teacherIds: null,
    searchText: '',
    searchIds: null,
    sortBy: 'topic',
    sortOrder: 'asc',
    loading: true,
    error: '',
    cart: [],
    showCart: false,
    name: '',
    phone: '',
    submitting: false,
    orderMessage: '',
    orderError: ''
  },
  computed: {
    sortedLessons() {
      const key = this.sortBy;
      const direction = this.sortOrder === 'asc' ? 1 : -1;
      let visible = this.lessons;
      if (this.searchIds) {
        visible = visible.filter(lesson => this.searchIds.includes(lesson._id));
      }
      if (this.teacherIds) {
        visible = visible.filter(lesson => this.teacherIds.includes(lesson._id));
      }

      // [...visible] makes a copy, so the original array isn't changed
      return [...visible].sort((a, b) => {
        let result;
        if (typeof a[key] === 'string') {
          result = a[key].localeCompare(b[key]);   // text: alphabetical
        } else {
          result = a[key] - b[key];                // numbers: price, space
        }
        return result * direction;
      });
    },
    cartItems() {
      return this.lessons
        .filter(lesson => this.cartCount(lesson._id) > 0)
        .map(lesson => ({ lesson: lesson, qty: this.cartCount(lesson._id) }));
    },
    cartTotal() {
      return this.cartItems.reduce((sum, item) => sum + item.qty * item.lesson.price, 0);
    },
    nameValid() {
      return /^[A-Za-z ]+$/.test(this.name);
    },
    phoneValid() {
      return /^[0-9]{9,11}$/.test(this.phone);
    },
    canCheckout() {
      return this.nameValid && this.phoneValid && this.cart.length > 0 && !this.submitting;
    }
  },
  methods: {
    search() {
      const q = this.searchText.trim();
      if (!q) {
        this.searchIds = null;
        return;
      }
      fetch(serverUrl + '/search?q=' + encodeURIComponent(q))
        .then(response => response.json())
        .then(results => {
          this.searchIds = results.map(lesson => lesson._id);
        })
        .catch(err => console.error(err));
    },
    fetchTeachers() {
      fetch(serverUrl + '/teachers')
        .then(response => response.json())
        .then(data => { this.teachers = data; })
        .catch(err => console.error(err));
    },
    filterByTeacher() {
      if (!this.selectedTeacher) {
        this.teacherIds = null;
        return;
      }
      fetch(serverUrl + '/teachers/' + this.selectedTeacher + '/lessons')
        .then(response => response.json())
        .then(results => {
          this.teacherIds = results.map(lesson => lesson._id);
        })
        .catch(err => console.error(err));
    },
    cartCount(id) {
      let count = 0;
      for (let i = 0; i < this.cart.length; i++) {
        if (this.cart[i] === id) count++;
      }
      return count;
    },
    addToCart(lesson) {
      if (lesson.space > 0) {
        lesson.space--;
        this.cart.push(lesson._id);
      }
    },
    removeFromCart(lesson) {
      const index = this.cart.indexOf(lesson._id);
      if (index !== -1) {
        this.cart.splice(index, 1);
        lesson.space++;
      }
    },
    setQty(lesson, qty) {
      const diff = qty - this.cartCount(lesson._id);
      if (diff > 0) {
        for (let i = 0; i < diff; i++) this.addToCart(lesson);
      } else {
        for (let i = 0; i < -diff; i++) this.removeFromCart(lesson);
      }
    },
    toggleCart() {
      this.showCart = !this.showCart;
    },
    checkout() {
      if (!this.canCheckout) return;
      this.submitting = true;
      this.orderError = '';

      const items = this.cartItems.map(item => ({
        lessonId: item.lesson._id,
        spaces: item.qty
      }));
      const order = {
        name: this.name,
        phone: this.phone,
        lessonIDs: items.map(i => i.lessonId),
        spaces: this.cart.length,
        items: items
      };
      const json = { 'Content-Type': 'application/json' };

      fetch(serverUrl + '/orders', {
        method: 'POST',
        headers: json,
        body: JSON.stringify(order)
      })
        .then(response => {
          if (!response.ok) throw new Error('Order was not saved');
          return Promise.all(this.cartItems.map(item =>
            fetch(serverUrl + '/lessons/' + item.lesson._id, {
              method: 'PUT',
              headers: json,
              body: JSON.stringify({ space: item.lesson.space })
            })
          ));
        })
        .then(() => {
          this.orderMessage = 'Thank you, ' + this.name + '! Your order has been submitted.';
          this.cart = [];
          this.name = '';
          this.phone = '';
        })
        .catch(err => {
          console.error(err);
          this.orderError = 'Something went wrong. Your order was not completed.';
        })
        .finally(() => { this.submitting = false; });
    },
    imageUrl(lesson) {
      return serverUrl + '/images/' + lesson.image;
    },
    teacherName(lesson) {
      const teacher = this.teachers.find(t => t.lessonIds.includes(lesson._id));
      return teacher ? teacher.firstName + ' ' + teacher.lastName : '';
    },
    fetchLessons() {
      this.loading = true;
      fetch(serverUrl + '/lessons')
        .then(response => response.json())
        .then(data => { this.lessons = data; })
        .catch(err => {
          this.error = 'Could not load lessons. Please try again.';
          console.error(err);
        })
        .finally(() => { this.loading = false; });
    }
  },
  created() {
    this.fetchLessons();
    this.fetchTeachers();
  }
});