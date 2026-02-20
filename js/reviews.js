(function() {
    'use strict';

    class ReviewManager {
        constructor() {
            this.storageKey = 'everwhite-reviews';
            this.reviews = this.loadReviews();
            this.currentEditId = null;

            this.initializeElements();
            this.bindEvents();
            this.renderReviews();
        }

        initializeElements() {
            this.form = document.getElementById('reviewForm');
            this.reviewsContainer = document.getElementById('reviewsContainer');
            this.template = document.getElementById('reviewTemplate');

            this.nameInput = document.getElementById('reviewName');
            this.emailInput = document.getElementById('reviewEmail');
            this.ratingSelect = document.getElementById('reviewRating');
            this.textTextarea = document.getElementById('reviewText');
            this.charCount = document.getElementById('charCount');
            this.nameError = document.getElementById('nameError');
            this.emailError = document.getElementById('emailError');
            this.ratingError = document.getElementById('ratingError');
            this.textError = document.getElementById('textError');
        }

        bindEvents() {
            this.form.addEventListener('submit', (e) => this.handleSubmit(e));

            this.textTextarea.addEventListener('input', () => this.updateCharCount());

            this.nameInput.addEventListener('blur', () => this.validateName());
            this.emailInput.addEventListener('blur', () => this.validateEmail());
            this.ratingSelect.addEventListener('change', () => this.validateRating());
            this.textTextarea.addEventListener('blur', () => this.validateText());
        }


        validateName() {
            const value = this.nameInput.value.trim();
            const nameRegex = /^[A-Za-zА-Яа-яЁё\s]+$/;

            if (!value) {
                this.showError(this.nameError, 'Имя обязательно для заполнения');
                return false;
            }

            if (value.length < 2) {
                this.showError(this.nameError, 'Имя должно содержать минимум 2 символа');
                return false;
            }

            if (!nameRegex.test(value)) {
                this.showError(this.nameError, 'Имя может содержать только буквы и пробелы');
                return false;
            }

            this.hideError(this.nameError);
            return true;
        }

        validateEmail() {
            const value = this.emailInput.value.trim();
            const emailRegex = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i;

            if (!value) {
                this.showError(this.emailError, 'Email обязателен для заполнения');
                return false;
            }

            if (!emailRegex.test(value)) {
                this.showError(this.emailError, 'Введите корректный email адрес');
                return false;
            }

            this.hideError(this.emailError);
            return true;
        }

        validateRating() {
            const value = this.ratingSelect.value;

            if (!value) {
                this.showError(this.ratingError, 'Выберите оценку');
                return false;
            }

            this.hideError(this.ratingError);
            return true;
        }

        validateText() {
            const value = this.textTextarea.value.trim();

            if (!value) {
                this.showError(this.textError, 'Текст отзыва обязателен');
                return false;
            }

            if (value.length < 10) {
                this.showError(this.textError, 'Отзыв должен содержать минимум 10 символов');
                return false;
            }

            if (value.length > 500) {
                this.showError(this.textError, 'Отзыв не должен превышать 500 символов');
                return false;
            }

            this.hideError(this.textError);
            return true;
        }

        validateForm() {
            const isNameValid = this.validateName();
            const isEmailValid = this.validateEmail();
            const isRatingValid = this.validateRating();
            const isTextValid = this.validateText();

            return isNameValid && isEmailValid && isRatingValid && isTextValid;
        }

        showError(element, message) {
            element.textContent = message;
            element.style.display = 'block';
        }

        hideError(element) {
            element.textContent = '';
            element.style.display = 'none';
        }


        handleSubmit(e) {
            e.preventDefault();

            if (!this.validateForm()) {
                return;
            }

            const reviewData = {
                id: this.currentEditId || Date.now().toString(),
                name: this.nameInput.value.trim(),
                email: this.emailInput.value.trim(),
                rating: parseInt(this.ratingSelect.value),
                text: this.textTextarea.value.trim(),
                date: this.currentEditId ?
                    this.reviews.find(r => r.id === this.currentEditId).date :
                    new Date().toISOString()
            };

            if (this.currentEditId) {
                this.updateReview(reviewData);
            } else {
                this.addReview(reviewData);
            }

            this.resetForm();
        }

        addReview(reviewData) {
            this.reviews.unshift(reviewData);
            this.saveReviews();
            this.renderReviews();
            this.showNotification('Отзыв успешно добавлен!', 'success');
        }

        updateReview(reviewData) {
            const index = this.reviews.findIndex(r => r.id === reviewData.id);
            if (index !== -1) {
                this.reviews[index] = reviewData;
                this.saveReviews();
                this.renderReviews();
                this.showNotification('Отзыв успешно обновлен!', 'success');
            }
        }

        deleteReview(id) {
            if (confirm('Вы уверены, что хотите удалить этот отзыв?')) {
                this.reviews = this.reviews.filter(review => review.id !== id);
                this.saveReviews();
                this.renderReviews();
                this.showNotification('Отзыв удален!', 'info');
            }
        }

        startEditReview(id) {
            const review = this.reviews.find(r => r.id === id);
            if (review) {
                this.currentEditId = id;
                this.nameInput.value = review.name;
                this.emailInput.value = review.email;
                this.ratingSelect.value = review.rating;
                this.textTextarea.value = review.text;
                this.updateCharCount();

                this.form.scrollIntoView({ behavior: 'smooth' });
                this.nameInput.focus();

                this.form.querySelector('button[type="submit"]').textContent = 'Обновить отзыв';
            }
        }

        cancelEdit() {
            this.currentEditId = null;
            this.resetForm();
        }

        resetForm() {
            this.form.reset();
            this.currentEditId = null;
            this.updateCharCount();
            this.clearErrors();

            this.form.querySelector('button[type="submit"]').textContent = 'Добавить отзыв';
        }

        clearErrors() {
            this.hideError(this.nameError);
            this.hideError(this.emailError);
            this.hideError(this.ratingError);
            this.hideError(this.textError);
        }


        renderReviews() {
            this.reviewsContainer.innerHTML = '';

            if (this.reviews.length === 0) {
                this.reviewsContainer.innerHTML = `
                    <div class="no-reviews">
                        <p>Пока нет отзывов. Будьте первым!</p>
                    </div>
                `;
                return;
            }

            this.reviews.forEach(review => {
                const reviewElement = this.createReviewElement(review);
                this.reviewsContainer.appendChild(reviewElement);
            });
        }

        createReviewElement(review) {
            const clone = this.template.content.cloneNode(true);
            const article = clone.querySelector('.review-card');

            article.dataset.id = review.id;
            article.querySelector('.reviewer-name').textContent = review.name;
            article.querySelector('.review-date').textContent = this.formatDate(review.date);
            article.querySelector('.review-text').textContent = review.text;

            const ratingValue = article.querySelector('.rating-value');
            ratingValue.textContent = `${review.rating}/5`;

            const ratingStars = article.querySelector('.rating-stars');
            ratingStars.textContent = '⭐'.repeat(review.rating);

            article.querySelector('.btn-edit').addEventListener('click', () => {
                this.startEditReview(review.id);
            });

            article.querySelector('.btn-delete').addEventListener('click', () => {
                this.deleteReview(review.id);
            });

            return clone;
        }


        updateCharCount() {
            const count = this.textTextarea.value.length;
            this.charCount.textContent = count;

            if (count > 500) {
                this.charCount.style.color = '#dc3545';
            } else if (count > 400) {
                this.charCount.style.color = '#ffc107';
            } else {
                this.charCount.style.color = 'var(--color-steel-gray)';
            }
        }

        formatDate(dateString) {
            const date = new Date(dateString);
            return date.toLocaleDateString('ru-RU', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        }

        showNotification(message, type = 'info') {
            const notification = document.createElement('div');
            notification.className = `notification notification-${type}`;
            notification.textContent = message;
            notification.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                padding: 1rem 1.5rem;
                background: ${type === 'success' ? '#28a745' : type === 'error' ? '#dc3545' : '#17a2b8'};
                color: white;
                border-radius: 5px;
                box-shadow: 0 4px 10px rgba(0,0,0,0.2);
                z-index: 10000;
                animation: slideIn 0.3s ease;
            `;

            document.body.appendChild(notification);

            setTimeout(() => {
                notification.style.animation = 'slideOut 0.3s ease';
                setTimeout(() => {
                    document.body.removeChild(notification);
                }, 300);
            }, 3000);
        }


        loadReviews() {
            try {
                const stored = localStorage.getItem(this.storageKey);
                return stored ? JSON.parse(stored) : [];
            } catch (error) {
                console.error('Ошибка загрузки отзывов:', error);
                return [];
            }
        }

        saveReviews() {
            try {
                localStorage.setItem(this.storageKey, JSON.stringify(this.reviews));
            } catch (error) {
                console.error('Ошибка сохранения отзывов:', error);
                this.showNotification('Ошибка сохранения отзывов', 'error');
            }
        }
    }

    document.addEventListener('DOMContentLoaded', function() {
        new ReviewManager();
        if (!document.querySelector('#notification-styles')) {
            const style = document.createElement('style');
            style.id = 'notification-styles';
            style.textContent = `
                @keyframes slideIn {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
                @keyframes slideOut {
                    from { transform: translateX(0); opacity: 1; }
                    to { transform: translateX(100%); opacity: 0; }
                }
                .no-reviews {
                    text-align: center;
                    padding: 3rem;
                    color: var(--color-steel-gray);
                    font-style: italic;
                }
            `;
            document.head.appendChild(style);
        }
    });

})();