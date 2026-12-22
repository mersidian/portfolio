// Inner pages: puts the 3D object, or objects, in the water at the top of the page.
{
  const box = document.querySelector('.afloat');
  if (box && window.Aquarium) {
    const { shapes, align, lift = '' } = box.dataset;
    Aquarium.mountFloat(box, {
      shapes: shapes.split(' '),
      align: align ? document.querySelectorAll(align) : [],
      lift: lift.split(' ').map(Number)
    });
  }
}
