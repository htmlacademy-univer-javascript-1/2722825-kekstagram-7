
import { getData } from './api.js';
import { renderThumbnails } from './thumbnails.js';
import './scale.js';
import './effects.js';
import './upload-form.js';
import { initFilters } from './filters.js';

const imgFilters = document.querySelector('.img-filters');

getData()
  .then((photos) => {
    renderThumbnails(photos);
    window.photos = photos;
    imgFilters.classList.remove('img-filters--inactive');
    initFilters(photos);
  })
  .catch(() => {
    const errorMessage = document.createElement('div');
    errorMessage.classList.add('data-error');
    errorMessage.textContent = 'Не удалось загрузить фотографии. Попробуйте обновить страницу.';
    document.body.append(errorMessage);
  });
