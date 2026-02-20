(function() {
    'use strict';

    const apiUrl = 'https://jsonplaceholder.typicode.com';
    let isLoading = false;

    function showLoading() {
        document.getElementById('loadingIndicator').style.display = 'flex';
        document.getElementById('postsContainer').innerHTML = '';
        document.getElementById('errorContainer').style.display = 'none';
    }

    function hideLoading() {
        document.getElementById('loadingIndicator').style.display = 'none';
    }

    function showError(message) {
        document.getElementById('errorContainer').innerHTML = `
            <div class="error-message">
                <h3>Ошибка!</h3>
                <p>${message}</p>
                <button class="retry-btn" onclick="loadPosts()">Попробовать снова</button>
            </div>
        `;
        document.getElementById('errorContainer').style.display = 'block';
    }

    function loadPosts() {
        if (isLoading) return;

        isLoading = true;
        showLoading();

        const promise = new Promise((resolve, reject) => {
            const randomUserId = Math.floor(Math.random() * 10) + 1;

            fetch(`${apiUrl}/posts?userId=${randomUserId}&_limit=4`)
                .then(response => {
                    if (!response.ok) {
                        throw new Error(`Ошибка сервера: ${response.status}`);
                    }
                    return response.json();
                })
                .then(data => resolve(data))
                .catch(error => reject(error));
        });

        promise
            .then(posts => {
                renderPosts(posts);
            })
            .catch(error => {
                let errorMessage = 'Неизвестная ошибка';
                if (error.message.includes('Failed to fetch')) {
                    errorMessage = 'Проверьте подключение к интернету';
                } else if (error.message.includes('404')) {
                    errorMessage = 'Сервер не найден';
                } else if (error.message.includes('500')) {
                    errorMessage = 'Ошибка на сервере';
                } else {
                    errorMessage = error.message;
                }
                showError(errorMessage);
            })
            .finally(() => {
                isLoading = false;
                hideLoading();
            });
    }

    function renderPosts(posts) {
        const container = document.getElementById('postsContainer');
        const template = document.getElementById('postTemplate');

        container.innerHTML = '';

        posts.forEach(post => {
            const clone = template.content.cloneNode(true);

            clone.querySelector('.user-name').textContent = `Пользователь ${post.userId}`;
            clone.querySelector('.user-email').textContent = `user${post.userId}@example.com`;
            clone.querySelector('.avatar-img').src = `https://i.pravatar.cc/150?img=${post.userId}`;
            clone.querySelector('.post-id').textContent = `ID: ${post.id}`;
            clone.querySelector('.post-title').textContent = post.title;
            clone.querySelector('.post-content').textContent = post.body;

            const tags = ['#горы', '#лыжи', '#отдых', '#курорт'];
            const randomTags = tags.sort(() => 0.5 - Math.random()).slice(0, 2);
            clone.querySelector('.post-tags').innerHTML =
                randomTags.map(tag => `<span class="tag">${tag}</span>`).join('');

            const likeBtn = clone.querySelector('.btn-like');
            const commentsBtn = clone.querySelector('.btn-comments');

            likeBtn.addEventListener('click', function() {
                const count = this.querySelector('.like-count');
                count.textContent = parseInt(count.textContent) + 1;
            });

            commentsBtn.addEventListener('click', function() {
                loadComments(post.id);
            });

            container.appendChild(clone);
        });
    }

    function loadComments(postId) {
        return new Promise((resolve, reject) => {
            fetch(`${apiUrl}/comments?postId=${postId}&_limit=3`)
                .then(response => response.json())
                .then(comments => {
                    alert(`У этого поста ${comments.length} комментариев`);
                    resolve(comments);
                })
                .catch(error => {
                    alert('Не удалось загрузить комментарии');
                    reject(error);
                });
        });
    }

    document.addEventListener('DOMContentLoaded', function() {
        const loadBtn = document.getElementById('loadPostsBtn');
        if (loadBtn) {
            loadBtn.addEventListener('click', loadPosts);
        }

        const filterSelect = document.getElementById('userFilter');
        if (filterSelect) {
            filterSelect.addEventListener('change', function() {
                if (this.value) {
                    showLoading();
                    fetch(`${apiUrl}/posts?userId=${this.value}&_limit=3`)
                        .then(response => response.json())
                        .then(posts => renderPosts(posts))
                        .catch(error => showError(error.message))
                        .finally(() => hideLoading());
                }
            });
        }

        fetch(`${apiUrl}/users`)
            .then(response => response.json())
            .then(users => {
                const filterSelect = document.getElementById('userFilter');
                users.forEach(user => {
                    const option = document.createElement('option');
                    option.value = user.id;
                    option.textContent = user.name;
                    filterSelect.appendChild(option);
                });
            });

        setTimeout(loadPosts, 2000);
    });

    window.loadPosts = loadPosts;

})();