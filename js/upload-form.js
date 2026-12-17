
import { initEffects, resetEffects, setEffectPreviews } from './effects.js';
import { initScale, resetScale } from './scale.js';
import { sendData } from './api.js';

const uploadForm = document.querySelector('.img-upload__form');
const uploadOverlay = document.querySelector('.img-upload__overlay');
const uploadFileInput = document.querySelector('.img-upload__input');
const previewImage = document.querySelector('.img-upload__preview img');
const uploadCancelButton = document.querySelector('.img-upload__cancel');
const submitButton = uploadForm.querySelector('.img-upload__submit');
const textHashtags = document.querySelector('.text__hashtags');
const textDescription = document.querySelector('.text__description');

const validateHashtag = (value) => {
  if (!value) {
    return true;
  }

  const hashtags = value.toLowerCase().split(' ').filter(Boolean);
  const regex = /^#[a-zа-яё0-9]{1,19}$/i;

  return hashtags.every((tag) => regex.test(tag));
};

const validateHashtagCount = (value) => {
  if (!value) {
    return true;
  }

  const hashtags = value.split(' ').filter(Boolean);

  return hashtags.length <= 5;
};

const validateHashtagUnique = (value) => {
  if (!value) {
    return true;
  }

  const hashtags = value.toLowerCase().split(' ').filter(Boolean);

  return new Set(hashtags).size === hashtags.length;
};

const pristine = new Pristine(uploadForm, {
  classTo: 'img-upload__field-wrapper',
  errorTextParent: 'img-upload__field-wrapper',
});

pristine.addValidator(textHashtags, validateHashtag, 'Неверный формат хэштега');
pristine.addValidator(textHashtags, validateHashtagCount, 'Нельзя больше 5 хэштегов');
pristine.addValidator(textHashtags, validateHashtagUnique, 'Хэштеги не должны повторяться');

const validateDescription = (value) => value.length <= 140;

pristine.addValidator(
  textDescription,
  validateDescription,
  'Комментарий не должен быть длиннее 140 символов',
  1
);

const closeUploadForm = () => {
  uploadOverlay.classList.add('hidden');
  document.body.classList.remove('modal-open');
  document.removeEventListener('keydown', onEscKeyDown);

  uploadForm.reset();
  resetScale();
  resetEffects();
  pristine.reset();
};

const openUploadForm = () => {
  uploadOverlay.classList.remove('hidden');
  document.body.classList.add('modal-open');
  initScale();
  initEffects();
  document.addEventListener('keydown', onEscKeyDown);
};

function onEscKeyDown(evt) {
  if (
    evt.key === 'Escape' &&
    document.activeElement !== textHashtags &&
    document.activeElement !== textDescription
  ) {
    evt.preventDefault();
    closeUploadForm();
  }
}

const showMessage = (type) => {
  const template = document.querySelector(`#${type}`);
  const message = template.content.cloneNode(true);
  const messageElement = message.querySelector(`.${type}`);
  const closeButton = message.querySelector(`.${type}__button`);

  document.body.append(messageElement);

  const closeMessage = () => {
    messageElement.remove();
    document.removeEventListener('keydown', onMessageEscKeyDown);

    if (!uploadOverlay.classList.contains('hidden')) {
      document.addEventListener('keydown', onEscKeyDown);
    }
  };

  const onMessageClick = (evt) => {
    if (evt.target === messageElement || evt.target === closeButton) {
      closeMessage();
    }
  };

  function onMessageEscKeyDown(evt) {
    if (evt.key === 'Escape') {
      evt.preventDefault();
      closeMessage();
    }
  }

  messageElement.addEventListener('click', onMessageClick);
  document.removeEventListener('keydown', onEscKeyDown);
  document.addEventListener('keydown', onMessageEscKeyDown);
};

uploadForm.addEventListener('submit', (evt) => {
  evt.preventDefault();

  if (!pristine.validate()) {
    return;
  }

  submitButton.disabled = true;

  sendData(new FormData(uploadForm))
    .then(() => {
      closeUploadForm();
      showMessage('success');
    })
    .catch(() => {
      showMessage('error');
    })
    .finally(() => {
      submitButton.disabled = false;
    });
});

uploadCancelButton.addEventListener('click', closeUploadForm);

uploadFileInput.addEventListener('change', () => {
  const file = uploadFileInput.files[0];

  if (file) {
    const imageUrl = URL.createObjectURL(file);

    previewImage.src = imageUrl;
    setEffectPreviews(imageUrl);
    openUploadForm();
  }
});
