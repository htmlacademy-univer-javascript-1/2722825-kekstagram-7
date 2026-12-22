import { initEffects, resetEffects, setEffectPreviews } from './effects.js';
import { initScale, resetScale } from './scale.js';
import { sendData } from './api.js';

const HASHTAG_PATTERN = /^#[a-zа-яё0-9]{1,19}$/i;
const MAX_HASHTAGS = 5;
const MAX_DESCRIPTION_LENGTH = 140;

const uploadForm = document.querySelector('.img-upload__form');
const uploadOverlay = document.querySelector('.img-upload__overlay');
const uploadFileInput = document.querySelector('.img-upload__input');
const previewImage = document.querySelector('.img-upload__preview img');
const uploadCancelButton = document.querySelector('.img-upload__cancel');
const submitButton = uploadForm.querySelector('.img-upload__submit');
const textHashtags = document.querySelector('.text__hashtags');
const textDescription = document.querySelector('.text__description');

const getHashtags = (value) => value.toLowerCase().split(' ').filter(Boolean);

const validateHashtag = (value) => {
  if (!value) {
    return true;
  }

  const hashtags = getHashtags(value);

  return hashtags.every((tag) => HASHTAG_PATTERN.test(tag));
};

const validateHashtagCount = (value) => {
  if (!value) {
    return true;
  }

  const hashtags = getHashtags(value);

  return hashtags.length <= MAX_HASHTAGS;
};

const validateHashtagUnique = (value) => {
  if (!value) {
    return true;
  }

  const hashtags = getHashtags(value);

  return new Set(hashtags).size === hashtags.length;
};

const pristine = new Pristine(uploadForm, {
  classTo: 'img-upload__field-wrapper',
  errorTextParent: 'img-upload__field-wrapper',
});

pristine.addValidator(textHashtags, validateHashtag, 'Неверный формат хэштега');
pristine.addValidator(
  textHashtags,
  validateHashtagCount,
  `Нельзя больше ${MAX_HASHTAGS} хэштегов`
);
pristine.addValidator(textHashtags, validateHashtagUnique, 'Хэштеги не должны повторяться');

const validateDescription = (value) => value.length <= MAX_DESCRIPTION_LENGTH;

pristine.addValidator(
  textDescription,
  validateDescription,
  `Комментарий не должен быть длиннее ${MAX_DESCRIPTION_LENGTH} символов`,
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

const createMessage = (type) => {
  const template = document.querySelector(`#${type}`);
  const message = template.content.cloneNode(true);

  return {
    message: message.querySelector(`.${type}`),
    closeButton: message.querySelector(`.${type}__button`),
  };
};

const closeMessage = (message, onMessageEscKeyDown) => {
  message.remove();
  document.removeEventListener('keydown', onMessageEscKeyDown);

  if (!uploadOverlay.classList.contains('hidden')) {
    document.addEventListener('keydown', onEscKeyDown);
  }
};

const addMessageListeners = (message, closeButton) => {
  const onMessageEscKeyDown = (evt) => {
    if (evt.key === 'Escape') {
      evt.preventDefault();
      closeMessage(message, onMessageEscKeyDown);
    }
  };

  const onMessageClick = (evt) => {
    if (evt.target === message || evt.target === closeButton) {
      closeMessage(message, onMessageEscKeyDown);
    }
  };

  message.addEventListener('click', onMessageClick);
  document.removeEventListener('keydown', onEscKeyDown);
  document.addEventListener('keydown', onMessageEscKeyDown);
};

const showMessage = (type) => {
  const { message, closeButton } = createMessage(type);

  document.body.append(message);
  addMessageListeners(message, closeButton);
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
