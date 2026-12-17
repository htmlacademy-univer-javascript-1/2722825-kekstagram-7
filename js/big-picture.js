
const bigPicture = document.querySelector('.big-picture');
const bigPictureImg = bigPicture.querySelector('.big-picture__img img');
const likesCount = bigPicture.querySelector('.likes-count');
const socialCaption = bigPicture.querySelector('.social__caption');
const socialComments = bigPicture.querySelector('.social__comments');
const closeButton = bigPicture.querySelector('#picture-cancel');

const commentCountBlock = bigPicture.querySelector('.social__comment-count');
const commentsCount = commentCountBlock.querySelector('.comments-count');
const commentsLoader = bigPicture.querySelector('.comments-loader');

const COMMENTS_STEP = 5;

let renderedCommentsCount = 0;
let currentComments = [];

const createCommentElement = (comment) => {
  const commentElement = document.createElement('li');
  commentElement.classList.add('social__comment');

  const commentPicture = document.createElement('img');
  commentPicture.classList.add('social__picture');
  commentPicture.src = comment.avatar;
  commentPicture.alt = comment.name;
  commentPicture.width = 35;
  commentPicture.height = 35;

  const commentText = document.createElement('p');
  commentText.classList.add('social__text');
  commentText.textContent = comment.message;

  commentElement.append(commentPicture);
  commentElement.append(commentText);

  return commentElement;
};

const updateCommentCount = () => {
  commentCountBlock.firstChild.textContent = `${renderedCommentsCount} из `;
  commentsCount.textContent = currentComments.length;
};

const renderCommentsPortion = () => {
  const fragment = document.createDocumentFragment();

  const nextComments = currentComments.slice(
    renderedCommentsCount,
    renderedCommentsCount + COMMENTS_STEP
  );

  nextComments.forEach((comment) => {
    const commentElement = createCommentElement(comment);
    fragment.append(commentElement);
  });

  socialComments.append(fragment);
  renderedCommentsCount += nextComments.length;

  updateCommentCount();

  if (renderedCommentsCount >= currentComments.length) {
    commentsLoader.classList.add('hidden');
  } else {
    commentsLoader.classList.remove('hidden');
  }
};

const onCommentsLoaderClick = () => {
  renderCommentsPortion();
};

const closeBigPicture = () => {
  bigPicture.classList.add('hidden');
  document.body.classList.remove('modal-open');

  closeButton.removeEventListener('click', closeBigPicture);
  commentsLoader.removeEventListener('click', onCommentsLoaderClick);
  document.removeEventListener('keydown', onDocumentKeydown);
};

const onDocumentKeydown = (evt) => {
  if (evt.key === 'Escape') {
    closeBigPicture();
  }
};

export const openBigPicture = (photo) => {
  bigPictureImg.src = photo.url;
  bigPictureImg.alt = photo.description;
  likesCount.textContent = photo.likes;
  socialCaption.textContent = photo.description;

  socialComments.innerHTML = '';
  currentComments = photo.comments;
  renderedCommentsCount = 0;

  commentCountBlock.classList.remove('hidden');

  renderCommentsPortion();

  bigPicture.classList.remove('hidden');
  document.body.classList.add('modal-open');

  closeButton.addEventListener('click', closeBigPicture);
  commentsLoader.addEventListener('click', onCommentsLoaderClick);
  document.addEventListener('keydown', onDocumentKeydown);
};
