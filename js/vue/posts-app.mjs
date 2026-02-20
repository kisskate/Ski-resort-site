import { createApp } from 'https://unpkg.com/vue@3/dist/vue.esm-browser.js';
import PostsComponent from './components/posts-component.mjs';

const app = createApp(PostsComponent);

app.mount('#vue-posts-app');

console.log('Vue Posts App mounted successfully');