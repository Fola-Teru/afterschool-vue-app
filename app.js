const serverUrl = 'https://m00999082-after-school.onrender.com';

new Vue({
  el: '#app',
  data: {
    lessons: [],
    sortBy: 'topic',
    sortOrder: 'asc'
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