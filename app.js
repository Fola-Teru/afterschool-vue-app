const serverUrl = 'https://m00999082-after-school.onrender.com';

new Vue({
  el: '#app',
  data: {
    lessons: [],
    sortBy: 'topic',
    sortOrder: 'asc',
    loading: true,
    error: '',
    cart: [],
    showCart: false
  },
  computed: {
    sortedLessons() {
      const key = this.sortBy;
      const direction = this.sortOrder === 'asc' ? 1 : -1;

      // [...this.lessons] makes a copy, so the original array isn't changed
      return [...this.lessons].sort((a, b) => {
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
    }
  },
  methods: {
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
    toggleCart() {
      this.showCart = !this.showCart;
    },
    imageUrl(lesson) {
      return serverUrl + '/images/' + lesson.image;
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
  }
});