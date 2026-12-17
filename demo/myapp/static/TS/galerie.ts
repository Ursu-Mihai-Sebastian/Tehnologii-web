const images: string[] = [
  "/static/MEDIA/tw.png",
  "/static/MEDIA/logo.png",
];

const mainImage = document.getElementById("carousel-image") as HTMLImageElement;

if (!mainImage) {
  throw new Error("Elementul carousel-image nu a fost gasit!");
}

let currentIndex = 0;

function showNextImage() {
  currentIndex = (currentIndex + 1) % images.length;
  mainImage.src = images[currentIndex]!;
}

setInterval(showNextImage, 3000);

// Step 12: Implement an animation using TypeScript for any lab element
mainImage.addEventListener("mouseenter", () => {
  mainImage.style.transform = "scale(1.1)";
});

mainImage.addEventListener("mouseleave", () => {
  mainImage.style.transform = "scale(1)";
});