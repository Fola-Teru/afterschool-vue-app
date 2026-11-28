const serverUrl = 'https://m00999082-after-school.onrender.com';

new Vue({
  el: '#app',
  data: {
    lessons: [],
    sortBy: 'topic',
    sortOrder: 'asc'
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
    }
  },
  methods: {
    imageUrl(lesson) {
      return serverUrl + '/images/' + lesson.image;
    },
    fetchLessons() {
      fetch(serverUrl + '/lessons')
        .then(response => response.json())
        .then(data => {
          this.lessons = data;
        })
        .catch(err => console.error('Could not load lessons:', err));
    }
  },
  created() {
    this.fetchLessons();
  }
});