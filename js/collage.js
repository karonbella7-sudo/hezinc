const viewer=document.querySelector('.lightbox');
if(viewer){
  document.querySelectorAll('[data-image]').forEach(button=>button.addEventListener('click',()=>{
    const img=viewer.querySelector('img');
    img.src=button.dataset.image;
    img.alt=button.querySelector('img').alt;
    viewer.querySelector('p').textContent=button.dataset.caption;
    viewer.showModal();
  }));
  viewer.querySelector('.close').addEventListener('click',()=>viewer.close());
  viewer.addEventListener('click',event=>{if(event.target===viewer)viewer.close();});
}

