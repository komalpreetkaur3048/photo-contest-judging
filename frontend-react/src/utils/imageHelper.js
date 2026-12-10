// Helper to compress an image file in the browser using <canvas>
export function compressImage(file, maxSize = 1200, quality = 0.75) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = (event) => {
            const image = new Image();

            image.onload = () => {
                let width = image.width;
                let height = image.height;

                if (width > maxSize || height > maxSize) {
                    const ratio = Math.min(maxSize / width, maxSize / height);
                    width = Math.round(width * ratio);
                    height = Math.round(height * ratio);
                }

                const canvas = document.createElement("canvas");
                canvas.width = width;
                canvas.height = height;

                const context = canvas.getContext("2d");
                context.drawImage(image, 0, 0, width, height);

                resolve(canvas.toDataURL("image/jpeg", quality));
            };

            image.onerror = () => reject(new Error("Could not process image."));
            image.src = event.target.result;
        };

        reader.onerror = () => reject(new Error("Could not read image."));
        reader.readAsDataURL(file);
    });
}
