import { renderThumbnails } from './thumbnails.js';

const RANDOM_PHOTOS_COUNT = 10;
const FILTERS_DEBOUNCE_DELAY = 500;

const filters = document.querySelector('.img-filters');
const defaultFilter = filters.querySelector('#filter-default');
const randomFilter = filters.querySelector('#filter-random');
const discussedFilter = filters.querySelector('#filter-discussed');

const getRandomPhotos = (photos) => {
  const shuffledPhotos = [...photos];

  for (let i = shuffledPhotos.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffledPhotos[i], shuffledPhotos[j]] = [shuffledPhotos[j], shuffledPhotos[i]];
  }

  return shuffledPhotos.slice(0, RANDOM_PHOTOS_COUNT);
};

const getDiscussedPhotos = (photos) =>
  [...photos].sort((a, b) => b.comments.length - a.comments.length);

const debounce = (callback, timeoutDelay = FILTERS_DEBOUNCE_DELAY) => {
  let timeoutId;

  return (...args) => {
    clearTimeout(timeoutId);

    timeoutId = setTimeout(() => callback(...args), timeoutDelay);
  };
};

const onFilterClick = debounce((photos, discussedPhotos, filter) => {
  if (filter === 'random') {
    renderThumbnails(getRandomPhotos(photos));
  } else if (filter === 'discussed') {
    renderThumbnails(discussedPhotos);
  } else {
    renderThumbnails(photos);
  }
});

const setActiveFilter = (activeButton) => {
  filters.querySelector('.img-filters__button--active')
    .classList.remove('img-filters__button--active');

  activeButton.classList.add('img-filters__button--active');
};

const initFilters = (photos) => {
  const discussedPhotos = getDiscussedPhotos(photos);

  const filterButtons = [
    { button: defaultFilter, type: 'default' },
    { button: randomFilter, type: 'random' },
    { button: discussedFilter, type: 'discussed' },
  ];

  filterButtons.forEach(({ button, type }) => {
    button.addEventListener('click', () => {
      if (button.classList.contains('img-filters__button--active')) {
        return;
      }

      setActiveFilter(button);
      onFilterClick(photos, discussedPhotos, type);
    });
  });
};

export { initFilters };
