(() => {
  const anchors = document.querySelectorAll('[data-lesson-preview]');
  const draw = () => {
    for(const canvas of anchors){
      window.lessonDrawing.drawScene(canvas,canvas.dataset.lessonPreview,'cover',Number(canvas.dataset.position));
    }
  };
  document.fonts.ready.then(draw);
})();
