/* eslint-disable no-unused-vars */

import { getData } from './api.js';
import { renderThumbnails } from './thumbnails.js';
import './scale.js';
import './effects.js';
import './upload-form.js';

getData()
  .then((photos) => {
    renderThumbnails(photos);
    window.photos = photos;
  })
  .catch(() => {
    const errorMessage = document.createElement('div');
    errorMessage.classList.add('data-error');
    errorMessage.textContent = 'Не удалось загрузить фотографии. Попробуйте обновить страницу.';
    document.body.append(errorMessage);
  });
