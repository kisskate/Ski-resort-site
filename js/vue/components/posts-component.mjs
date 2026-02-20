import { ref, reactive, onMounted, computed } from 'https://unpkg.com/vue@3/dist/vue.esm-browser.js';

export default {
    template: `
      <section id="user-posts" class="dynamic-content">
        <div>
          <h2 class="section-title">Последние обновления от гостей (Vue.js)</h2>

          <div class="controls">
            <button @click="loadPosts" class="btn" :disabled="isLoading">
              {{ isLoading ? 'Загрузка...' : 'Загрузить обновления' }}
            </button>
            <div class="filter-controls">
              <label for="userFilter">Фильтр по пользователю:</label>
              <select id="userFilter" v-model="selectedUser" @change="filterByUser">
                <option value="">Все пользователи</option>
                <option v-for="user in users" :value="user.id">
                  {{ user.name }}
                </option>
              </select>
            </div>
          </div>

          <div v-if="isLoading" class="loading-indicator">
            <div class="spinner"></div>
            <p>Загрузка данных...</p>
          </div>

          <div v-if="error" class="error-container">
            <div class="error-message">
              <h3>Ошибка!</h3>
              <p>{{ error }}</p>
              <button @click="loadPosts" class="retry-btn">Попробовать снова</button>
            </div>
          </div>

          <div class="posts-grid">
            <div v-if="!isLoading && !error && filteredPosts.length === 0" class="no-posts">
              Нажмите "Загрузить обновления" чтобы увидеть посты
            </div>

            <article v-for="post in filteredPosts" :key="post.id" class="post-card">
              <div class="post-header">
                <div class="user-info">
                  <div class="user-avatar">
                    <img :src="'https://i.pravatar.cc/150?img=' + post.userId"
                         alt="Аватар пользователя"
                         class="avatar-img">
                  </div>
                  <div>
                    <h3 class="user-name">Пользователь {{ post.userId }}</h3>
                    <div class="user-email">user{{ post.userId }}@example.com</div>
                  </div>
                </div>
                <div class="post-id">ID: {{ post.id }}</div>
              </div>

              <div class="post-body">
                <h4 class="post-title">{{ post.title }}</h4>
                <p class="post-content">{{ post.body }}</p>
              </div>

              <div class="post-footer">
                <div class="post-actions">
                  <button @click="incrementLike(post.id)" class="btn-like">
                    ❤️ <span class="like-count">{{ getLikes(post.id) }}</span>
                  </button>
                  <button @click="loadComments(post.id)" class="btn-comments">
                    💬 Комментарии
                  </button>
                </div>
                <div class="post-meta">
                                <span class="post-tags">
                                    <span v-for="tag in getRandomTags()" class="tag">{{ tag }}</span>
                                </span>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>
    `,

    setup() {
        const apiUrl = 'https://jsonplaceholder.typicode.com';

        const posts = ref([]);
        const users = ref([]);
        const selectedUser = ref('');
        const isLoading = ref(false);
        const error = ref('');
        const likes = ref({});

        const loadPosts = async () => {
            if (isLoading.value) return;

            isLoading.value = true;
            error.value = '';

            try {
                const randomUserId = Math.floor(Math.random() * 10) + 1;
                const response = await fetch(`${apiUrl}/posts?userId=${randomUserId}&_limit=4`);

                if (!response.ok) {
                    throw new Error(`Ошибка сервера: ${response.status}`);
                }

                const data = await response.json();
                posts.value = data;

                data.forEach(post => {
                    if (!likes.value[post.id]) {
                        likes.value[post.id] = 0;
                    }
                });

            } catch (err) {
                let errorMessage = 'Неизвестная ошибка';
                if (err.message.includes('Failed to fetch')) {
                    errorMessage = 'Проверьте подключение к интернету';
                } else if (err.message.includes('404')) {
                    errorMessage = 'Сервер не найден';
                } else if (err.message.includes('500')) {
                    errorMessage = 'Ошибка на сервере';
                } else {
                    errorMessage = err.message;
                }
                error.value = errorMessage;
            } finally {
                isLoading.value = false;
            }
        };

        const loadUsers = async () => {
            try {
                const response = await fetch(`${apiUrl}/users`);
                users.value = await response.json();
            } catch (err) {
                console.error('Ошибка загрузки пользователей:', err);
            }
        };

        const filterByUser = async () => {
            if (!selectedUser.value) {
                await loadPosts();
                return;
            }

            isLoading.value = true;
            try {
                const response = await fetch(`${apiUrl}/posts?userId=${selectedUser.value}&_limit=3`);
                posts.value = await response.json();
            } catch (err) {
                error.value = 'Ошибка фильтрации';
            } finally {
                isLoading.value = false;
            }
        };

        const incrementLike = (postId) => {
            if (!likes.value[postId]) {
                likes.value[postId] = 0;
            }
            likes.value[postId]++;

            likes.value = { ...likes.value };
        };

        const getLikes = (postId) => {
            return likes.value[postId] || 0;
        };

        const loadComments = async (postId) => {
            try {
                const response = await fetch(`${apiUrl}/comments?postId=${postId}&_limit=3`);
                const comments = await response.json();
                alert(`У этого поста ${comments.length} комментариев`);
            } catch (err) {
                alert('Не удалось загрузить комментарии');
            }
        };

        const getRandomTags = () => {
            const tags = ['#горы', '#лыжи', '#отдых', '#курорт'];
            return tags.sort(() => 0.5 - Math.random()).slice(0, 2);
        };

        const filteredPosts = computed(() => {
            return posts.value;
        });

        onMounted(async () => {
            await loadUsers();
            setTimeout(loadPosts, 2000);
        });

        return {
            posts,
            users,
            selectedUser,
            isLoading,
            error,
            filteredPosts,
            loadPosts,
            filterByUser,
            incrementLike,
            getLikes,
            loadComments,
            getRandomTags
        };
    }
};