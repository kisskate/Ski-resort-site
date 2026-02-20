import { createApp } from 'https://unpkg.com/vue@3/dist/vue.esm-browser.js';

import ReviewsComponent from './components/reviews-component.mjs';

const app = createApp(ReviewsComponent);

app.mount('#vue-reviews-app');

console.log('Vue Reviews App mounted successfully');