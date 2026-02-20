import { ref, reactive, onMounted } from 'https://unpkg.com/vue@3/dist/vue.esm-browser.js';

export default {
    template: `
      <section class="reviews-section">
        <div>
          <h2 class="section-title">Отзывы гостей (Vue.js)</h2>

          <form @submit.prevent="handleSubmit" class="review-form">
            <h3>Оставить отзыв</h3>

            <div class="form-group">
              <label for="reviewName">Ваше имя *</label>
              <input
                  type="text"
                  id="reviewName"
                  v-model="form.name"
                  @blur="validateName"
                  required
                  minlength="2"
                  maxlength="50"
                  pattern="[A-Za-zА-Яа-яЁё\\s]+"
                  title="Только буквы и пробелы">
              <span class="error-message" v-if="errors.name">{{ errors.name }}</span>
            </div>

            <div class="form-group">
              <label for="reviewEmail">Email *</label>
              <input
                  type="email"
                  id="reviewEmail"
                  v-model="form.email"
                  @blur="validateEmail"
                  required
                  pattern="[a-z0-9._%+-]+@[a-z0-9.-]+\\.[a-z]{2,}$">
              <span class="error-message" v-if="errors.email">{{ errors.email }}</span>
            </div>

            <div class="form-group">
              <label for="reviewRating">Оценка *</label>
              <select
                  id="reviewRating"
                  v-model="form.rating"
                  @change="validateRating"
                  required>
                <option value="">Выберите оценку</option>
                <option value="5">Отлично (5⭐)</option>
                <option value="4">Хорошо (4⭐)</option>
                <option value="3">Удовлетворительно (3⭐)</option>
                <option value="2">Плохо (2⭐)</option>
                <option value="1">Ужасно (1⭐)</option>
              </select>
              <span class="error-message" v-if="errors.rating">{{ errors.rating }}</span>
            </div>

            <div class="form-group">
              <label for="reviewText">Текст отзыва *</label>
              <textarea
                  id="reviewText"
                  v-model="form.text"
                  @input="updateCharCount"
                  @blur="validateText"
                  required
                  minlength="10"
                  maxlength="500"
                  placeholder="Поделитесь вашими впечатлениями о курорте..."></textarea>
              <span class="error-message" v-if="errors.text">{{ errors.text }}</span>
              <div class="char-counter"><span>{{ charCount }}</span>/500</div>
            </div>

            <button type="submit" class="btn">
              {{ editingId ? 'Обновить отзыв' : 'Добавить отзыв' }}
            </button>
            <button
                type="button"
                class="btn"
                @click="cancelEdit"
                v-if="editingId"
                style="margin-left: 10px; background-color: #6c757d;">
              Отмена
            </button>
          </form>

          <div class="reviews-container">
            <div v-if="reviews.length === 0" class="no-reviews">
              <p>Пока нет отзывов. Будьте первым!</p>
            </div>

            <article
                v-for="review in reviews"
                :key="review.id"
                class="review-card"
                :class="{ editing: editingId === review.id }">

              <div class="review-header">
                <div class="reviewer-info">
                  <h4 class="reviewer-name">{{ review.name }}</h4>
                  <span class="review-date">{{ formatDate(review.date) }}</span>
                </div>
                <div class="review-rating">
                  <span class="rating-stars">{{ getStars(review.rating) }}</span>
                  <span class="rating-value">{{ review.rating }}/5</span>
                </div>
              </div>

              <div class="review-content" v-if="editingId !== review.id">
                <p class="review-text">{{ review.text }}</p>
              </div>

              <form
                  v-if="editingId === review.id"
                  @submit.prevent="updateReview(review.id)"
                  class="edit-form">
                            <textarea
                                v-model="editText"
                                required
                                minlength="10"
                                maxlength="500"></textarea>
                <div class="edit-actions">
                  <button type="submit" class="btn-edit">Сохранить</button>
                  <button type="button" class="btn-delete" @click="cancelEdit">Отмена</button>
                </div>
              </form>

              <div class="review-actions" v-if="editingId !== review.id">
                <button class="btn-edit" @click="startEdit(review)">Редактировать</button>
                <button class="btn-delete" @click="deleteReview(review.id)">Удалить</button>
              </div>
            </article>
          </div>
        </div>
      </section>
    `,

    setup() {
        const storageKey = 'everwhite-reviews-vue';

        const reviews = ref(JSON.parse(localStorage.getItem(storageKey)) || []);
        const form = reactive({
            name: '',
            email: '',
            rating: '',
            text: ''
        });
        const errors = reactive({
            name: '',
            email: '',
            rating: '',
            text: ''
        });
        const editingId = ref(null);
        const editText = ref('');
        const charCount = ref(0);

        const validateName = () => {
            const value = form.name.trim();
            const nameRegex = /^[A-Za-zА-Яа-яЁё\s]+$/;

            if (!value) {
                errors.name = 'Имя обязательно для заполнения';
                return false;
            }
            if (value.length < 2) {
                errors.name = 'Имя должно содержать минимум 2 символа';
                return false;
            }
            if (!nameRegex.test(value)) {
                errors.name = 'Имя может содержать только буквы и пробелы';
                return false;
            }
            errors.name = '';
            return true;
        };

        const validateEmail = () => {
            const value = form.email.trim();
            const emailRegex = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i;

            if (!value) {
                errors.email = 'Email обязателен для заполнения';
                return false;
            }
            if (!emailRegex.test(value)) {
                errors.email = 'Введите корректный email адрес';
                return false;
            }
            errors.email = '';
            return true;
        };

        const validateRating = () => {
            if (!form.rating) {
                errors.rating = 'Выберите оценку';
                return false;
            }
            errors.rating = '';
            return true;
        };

        const validateText = () => {
            const value = form.text.trim();

            if (!value) {
                errors.text = 'Текст отзыва обязателен';
                return false;
            }
            if (value.length < 10) {
                errors.text = 'Отзыв должен содержать минимум 10 символов';
                return false;
            }
            if (value.length > 500) {
                errors.text = 'Отзыв не должен превышать 500 символов';
                return false;
            }
            errors.text = '';
            return true;
        };

        const validateForm = () => {
            return validateName() && validateEmail() && validateRating() && validateText();
        };

        const handleSubmit = () => {
            if (!validateForm()) return;

            const reviewData = {
                id: editingId.value || Date.now().toString(),
                name: form.name.trim(),
                email: form.email.trim(),
                rating: parseInt(form.rating),
                text: form.text.trim(),
                date: editingId.value ?
                    reviews.value.find(r => r.id === editingId.value).date :
                    new Date().toISOString()
            };

            if (editingId.value) {
                const index = reviews.value.findIndex(r => r.id === editingId.value);
                if (index !== -1) {
                    reviews.value[index] = reviewData;
                    showNotification('Отзыв успешно обновлен!', 'success');
                }
            } else {
                reviews.value.unshift(reviewData);
                showNotification('Отзыв успешно добавлен!', 'success');
            }

            saveReviews();
            resetForm();
        };

        const deleteReview = (id) => {
            if (confirm('Вы уверены, что хотите удалить этот отзыв?')) {
                reviews.value = reviews.value.filter(review => review.id !== id);
                saveReviews();
                showNotification('Отзыв удален!', 'info');
            }
        };

        const startEdit = (review) => {
            editingId.value = review.id;
            editText.value = review.text;
            form.name = review.name;
            form.email = review.email;
            form.rating = review.rating.toString();
            form.text = review.text;
            updateCharCount();
        };

        const updateReview = (id) => {
            const review = reviews.value.find(r => r.id === id);
            if (review && editText.value.trim().length >= 10) {
                review.text = editText.value.trim();
                saveReviews();
                editingId.value = null;
                resetForm();
                showNotification('Отзыв обновлен!', 'success');
            }
        };

        const cancelEdit = () => {
            editingId.value = null;
            resetForm();
        };

        const updateCharCount = () => {
            charCount.value = form.text.length;
        };

        const formatDate = (dateString) => {
            const date = new Date(dateString);
            return date.toLocaleDateString('ru-RU', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        };

        const getStars = (rating) => {
            return '⭐'.repeat(rating);
        };

        const resetForm = () => {
            form.name = '';
            form.email = '';
            form.rating = '';
            form.text = '';
            editingId.value = null;
            editText.value = '';
            charCount.value = 0;
            Object.keys(errors).forEach(key => errors[key] = '');
        };

        const saveReviews = () => {
            localStorage.setItem(storageKey, JSON.stringify(reviews.value));
        };

        const showNotification = (message, type = 'info') => {
            alert(`${type === 'success' ? '✅' : 'ℹ️'} ${message}`);
        };

        onMounted(() => {
            console.log('Reviews component mounted');
        });

        return {
            reviews,
            form,
            errors,
            editingId,
            editText,
            charCount,
            validateName,
            validateEmail,
            validateRating,
            validateText,
            handleSubmit,
            deleteReview,
            startEdit,
            updateReview,
            cancelEdit,
            updateCharCount,
            formatDate,
            getStars
        };
    }
};