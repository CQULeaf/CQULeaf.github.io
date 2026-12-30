// Preserve the native source and controls if JavaScript is off or a player fails.
(function () {
  const project = document.querySelector('.robot-project-page');
  if (!project) return;
  const previews = 'IntersectionObserver' in window && !navigator.connection?.saveData
    ? new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        previews.unobserve(target);
        if (target.paused && !target.readyState) target.preload = 'metadata';
      }
    }, { rootMargin: '300px 0px' })
    : null;

  for (const video of project.querySelectorAll('video')) {
    const source = video.querySelector('source');
    if (!source) continue;
    if (video.hasAttribute('data-nearby')) previews?.observe(video);
    let message;
    function failed() {
      if (message) return;
      message = document.createElement('p');
      message.setAttribute('role', 'status');
      const link = document.createElement('a');
      link.href = source.src;
      link.textContent = project.dataset.openVideo;
      message.append(project.dataset.videoError + ' · ', link);
      video.after(message);
    }
    video.addEventListener('error', failed);
    source.addEventListener('error', failed);
    video.addEventListener('loadeddata', () => {
      message?.remove();
      message = null;
    });
    if (video.error || video.networkState === video.NETWORK_NO_SOURCE) failed();
  }
})();
