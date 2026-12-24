// ===============================
// FILETOOLS - MAIN JAVASCRIPT
// ===============================

// ELEMENTS
var imageInput = document.getElementById("imageInput");
var preview = document.getElementById("preview");
var fileInfo = document.getElementById("fileInfo");

// COMPRESS
var quality = document.getElementById("quality");
var qualityValue = document.getElementById("qualityValue");
var compressBtn = document.getElementById("compressBtn");
var result = document.getElementById("result");

// RESIZE
var resizeWidth = document.getElementById("resizeWidth");
var resizeHeight = document.getElementById("resizeHeight");
var resizeBtn = document.getElementById("resizeBtn");
var resizeResult = document.getElementById("resizeResult");

// CROP
var cropArea = document.getElementById("cropArea");
var cropImage = document.getElementById("cropImage");
var cropSelection = document.getElementById("cropSelection");
var cropBtn = document.getElementById("cropBtn");
var cropResult = document.getElementById("cropResult");
var cropPreview = document.getElementById("cropPreview");
var cropDownload = document.getElementById("cropDownload");

// ROTATE
var rotateLeft = document.getElementById("rotateLeft");
var rotateRight = document.getElementById("rotateRight");
var rotate180 = document.getElementById("rotate180");
var rotatePreview = document.getElementById("rotatePreview");
var rotateDownload = document.getElementById("rotateDownload");

// CONVERT
var convertFormat = document.getElementById("convertFormat");
var convertBtn = document.getElementById("convertBtn");
var convertPreview = document.getElementById("convertPreview");
var convertDownload = document.getElementById("convertDownload");

// PDF
var pdfBtn = document.getElementById("pdfBtn");
var pdfResult = document.getElementById("pdfResult");

// UPLOAD AREA
var uploadArea = document.getElementById("uploadArea");
var removeImageBtn = document.getElementById("removeImageBtn");

// GLOBAL VARIABLES
var file = null;
var rotateAngle = 0;
var rotateURL = "";
var convertURL = "";
var pdfURL = "";
var cropURL = "";

// CROP POSITION
var cropX = 10;
var cropY = 10;
var cropW = 80;
var cropH = 80;
var cropRatio = 0;
var cropMode = "";
var cropStartX = 0;
var cropStartY = 0;
var startCropX = 0;
var startCropY = 0;
var startCropW = 0;
var startCropH = 0;


// ===============================
// IMAGE UPLOAD
// ===============================

imageInput.addEventListener("change", function() {

    if (!imageInput.files.length) return;

    file = imageInput.files[0];

    if (!file.type.startsWith("image/")) {
        alert("Pilih file gambar ya!");
        imageInput.value = "";
        file = null;
        return;
    }

    var imageURL = URL.createObjectURL(file);

    // FILE INFORMATION
    fileInfo.innerHTML =
        "<p>Nama: " + file.name + "</p>" +
        "<p>Ukuran: " + (file.size / 1024).toFixed(2) + " KB</p>";

    // MAIN PREVIEW
    preview.style.display = "block";
    preview.innerHTML = "";

    var mainImage = document.createElement("img");
    mainImage.src = imageURL;
    mainImage.style.maxWidth = "100%";
    preview.appendChild(mainImage);

    // CROP IMAGE
    cropImage.src = imageURL;
    cropImage.style.display = "block";
    cropArea.style.display = "block";
    cropSelection.style.display = "block";

    cropX = 10;
    cropY = 10;
    cropW = 80;
    cropH = 80;
    cropRatio = 0;

    updateCrop();

    // RESET ROTATE
    rotateAngle = 0;
    rotatePreview.innerHTML = "";

    // REVOKE OLD URL
    if (rotateURL) URL.revokeObjectURL(rotateURL);
    if (convertURL) URL.revokeObjectURL(convertURL);
    if (pdfURL) URL.revokeObjectURL(pdfURL);
    if (cropURL) URL.revokeObjectURL(cropURL);

    rotateURL = "";
    convertURL = "";
    pdfURL = "";
    cropURL = "";

    // CLEAR OLD RESULTS
    result.innerHTML = "";
    resizeResult.innerHTML = "";
    cropPreview.innerHTML = "";
    cropDownload.innerHTML = "";
    convertPreview.innerHTML = "";
    convertDownload.innerHTML = "";
    pdfResult.innerHTML = "";

    cropResult.querySelector("h3").textContent = "Preview Hasil Crop";
});


// ===============================
// REMOVE IMAGE
// ===============================

removeImageBtn.addEventListener("click", function() {

    imageInput.value = "";
    file = null;

    // MAIN PREVIEW
    preview.innerHTML = "";
    preview.style.display = "none";

    // FILE INFORMATION
    fileInfo.innerHTML = "";

    // CROP
    cropImage.removeAttribute("src");
    cropImage.style.display = "none";
    cropArea.style.display = "none";
    cropSelection.style.display = "none";

    cropPreview.innerHTML = "";
    cropDownload.innerHTML = "";
    cropResult.querySelector("h3").textContent = "Preview Hasil Crop";

    // ROTATE
    rotatePreview.innerHTML = "";
    rotateAngle = 0;

    // CLEAR RESULTS
    result.innerHTML = "";
    resizeResult.innerHTML = "";
    convertPreview.innerHTML = "";
    convertDownload.innerHTML = "";
    pdfResult.innerHTML = "";

    // REVOKE URL
    if (rotateURL) URL.revokeObjectURL(rotateURL);
    if (convertURL) URL.revokeObjectURL(convertURL);
    if (pdfURL) URL.revokeObjectURL(pdfURL);
    if (cropURL) URL.revokeObjectURL(cropURL);

    rotateURL = "";
    convertURL = "";
    pdfURL = "";
    cropURL = "";

    alert("Gambar berhasil dihapus!");
});


// ===============================
// DRAG AND DROP
// ===============================

uploadArea.addEventListener("dragover", function(event) {
    event.preventDefault();
    uploadArea.classList.add("dragover");
});

uploadArea.addEventListener("dragleave", function() {
    uploadArea.classList.remove("dragover");
});

uploadArea.addEventListener("drop", function(event) {

    event.preventDefault();
    uploadArea.classList.remove("dragover");

    var droppedFiles = event.dataTransfer.files;

    if (droppedFiles.length > 0 && droppedFiles[0].type.startsWith("image/")) {
        imageInput.files = droppedFiles;
        imageInput.dispatchEvent(new Event("change"));
    } else {
        alert("Pilih file gambar ya!");
    }
});


// ===============================
// COMPRESS IMAGE
// ===============================

quality.addEventListener("input", function() {
    qualityValue.textContent = quality.value + "%";
});

compressBtn.addEventListener("click", function() {

    if (!file) {
        alert("Pilih gambar terlebih dahulu!");
        return;
    }

    var img = new Image();

    img.onload = function() {

        var canvas = document.createElement("canvas");
        var ctx = canvas.getContext("2d");

        canvas.width = img.width;
        canvas.height = img.height;

        ctx.drawImage(img, 0, 0);

        canvas.toBlob(function(blob) {

            if (!blob) {
                alert("Gagal mengompres gambar!");
                return;
            }

            var url = URL.createObjectURL(blob);

            result.innerHTML = `
                <p>Original: ${(file.size / 1024).toFixed(2)} KB</p>
                <p>Compressed: ${(blob.size / 1024).toFixed(2)} KB</p>
                <a href="${url}" download="FileTools-Compressed.jpg">
                    Download Image
                </a>
            `;

        }, "image/jpeg", Number(quality.value) / 100);
    };

    img.onerror = function() {
        alert("Gambar gagal dibaca!");
    };

    img.src = URL.createObjectURL(file);
});


// ===============================
// RESIZE IMAGE
// ===============================

resizeBtn.addEventListener("click", function() {

    if (!file) {
        alert("Pilih gambar terlebih dahulu!");
        return;
    }

    var width = Number(resizeWidth.value);
    var height = Number(resizeHeight.value);

    if (width <= 0 || height <= 0) {
        alert("Masukkan ukuran yang benar!");
        return;
    }

    var img = new Image();

    img.onload = function() {

        var canvas = document.createElement("canvas");
        var ctx = canvas.getContext("2d");

        canvas.width = width;
        canvas.height = height;

        ctx.drawImage(img, 0, 0, width, height);

        canvas.toBlob(function(blob) {

            if (!blob) {
                alert("Gagal resize gambar!");
                return;
            }

            var url = URL.createObjectURL(blob);

            resizeResult.innerHTML = `
                <p>Resize berhasil!</p>
                <p>${width} × ${height} px</p>
                <a href="${url}" download="FileTools-Resized.jpg">
                    Download Image
                </a>
            `;

        }, "image/jpeg", 0.95);
    };

    img.src = URL.createObjectURL(file);
});


// ===============================
// CROP IMAGE
// ===============================

function updateCrop() {

    if (!cropSelection) return;

    cropSelection.style.left = cropX + "%";
    cropSelection.style.top = cropY + "%";
    cropSelection.style.width = cropW + "%";
    cropSelection.style.height = cropH + "%";
}


// CROP DRAG AND RESIZE

cropSelection.addEventListener("pointerdown", function(e) {

    if (!file) return;

    e.preventDefault();

    var handle = e.target.getAttribute("data-handle");

    cropMode = handle ? handle : "move";

    cropStartX = e.clientX;
    cropStartY = e.clientY;

    startCropX = cropX;
    startCropY = cropY;
    startCropW = cropW;
    startCropH = cropH;

    cropSelection.setPointerCapture(e.pointerId);
});


cropSelection.addEventListener("pointermove", function(e) {

    if (!cropMode) return;

    var rect = cropArea.getBoundingClientRect();

    var dx = (e.clientX - cropStartX) / rect.width * 100;
    var dy = (e.clientY - cropStartY) / rect.height * 100;

    var minSize = 3;

    if (cropMode === "move") {

        cropX = Math.max(0, Math.min(100 - cropW, startCropX + dx));
        cropY = Math.max(0, Math.min(100 - cropH, startCropY + dy));

    } else {

        var left = startCropX;
        var top = startCropY;
        var right = startCropX + startCropW;
        var bottom = startCropY + startCropH;

        if (cropMode.includes("l")) {
            left = Math.max(0, Math.min(right - minSize, startCropX + dx));
        }

        if (cropMode.includes("r")) {
            right = Math.max(left + minSize, Math.min(100, startCropX + startCropW + dx));
        }

        if (cropMode.includes("t")) {
            top = Math.max(0, Math.min(bottom - minSize, startCropY + dy));
        }

        if (cropMode.includes("b")) {
            bottom = Math.max(top + minSize, Math.min(100, startCropY + startCropH + dy));
        }

        cropX = left;
        cropY = top;
        cropW = right - left;
        cropH = bottom - top;
    }

    updateCrop();
});


cropSelection.addEventListener("pointerup", function() {
    cropMode = "";
});

cropSelection.addEventListener("pointercancel", function() {
    cropMode = "";
});


// CROP RATIO BUTTONS

var ratioButtons = document.querySelectorAll(".crop-ratios button");

ratioButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        var ratio = button.getAttribute("data-ratio");

        if (ratio === "free") {
            cropRatio = 0;
        } else {
            cropRatio = Number(ratio);
        }

        if (cropRatio > 0) {

            var rect = cropArea.getBoundingClientRect();

            var imageRatio = rect.width / rect.height;
            var selectionRatio = cropRatio / imageRatio;

            cropW = 80;
            cropH = cropW / selectionRatio;

            if (cropH > 80) {
                cropH = 80;
                cropW = cropH * selectionRatio;
            }

            cropX = (100 - cropW) / 2;
            cropY = (100 - cropH) / 2;
        }

        updateCrop();
    });
});


// CROP DOWNLOAD

cropBtn.addEventListener("click", function() {

    if (!file) {
        alert("Pilih gambar terlebih dahulu!");
        return;
    }

    var img = new Image();
    var imageURL = URL.createObjectURL(file);

    img.onload = function() {

        var imageRect = cropImage.getBoundingClientRect();
        var selectionRect = cropSelection.getBoundingClientRect();

        var scaleX = img.naturalWidth / imageRect.width;
        var scaleY = img.naturalHeight / imageRect.height;

        var x = (selectionRect.left - imageRect.left) * scaleX;
        var y = (selectionRect.top - imageRect.top) * scaleY;

        var width = selectionRect.width * scaleX;
        var height = selectionRect.height * scaleY;

        x = Math.max(0, Math.min(x, img.naturalWidth));
        y = Math.max(0, Math.min(y, img.naturalHeight));

        width = Math.min(width, img.naturalWidth - x);
        height = Math.min(height, img.naturalHeight - y);

        var canvas = document.createElement("canvas");
        var ctx = canvas.getContext("2d");

        canvas.width = Math.round(width);
        canvas.height = Math.round(height);

        if (!canvas.width || !canvas.height) {
            alert("Area crop tidak valid!");
            URL.revokeObjectURL(imageURL);
            return;
        }

        ctx.drawImage(
            img,
            x, y, width, height,
            0, 0, canvas.width, canvas.height
        );

        canvas.toBlob(function(blob) {

            URL.revokeObjectURL(imageURL);

            if (!blob) {
                alert("Gagal crop gambar!");
                return;
            }

            if (cropURL) URL.revokeObjectURL(cropURL);

            cropURL = URL.createObjectURL(blob);

            cropPreview.innerHTML = "";

            var resultImage = document.createElement("img");
            resultImage.src = cropURL;
            resultImage.style.maxWidth = "100%";
            resultImage.style.height = "auto";

            cropPreview.appendChild(resultImage);

            cropDownload.innerHTML = `
                <a href="${cropURL}" download="FileTools-Cropped.png">
                    Download Hasil Crop
                </a>
            `;

            cropResult.querySelector("h3").textContent = "Preview Hasil Crop";

        }, "image/png");
    };

    img.onerror = function() {
        URL.revokeObjectURL(imageURL);
        alert("Gambar gagal dibaca!");
    };

    img.src = imageURL;
});


// ===============================
// ROTATE IMAGE
// ===============================

function showRotatedImage() {

    if (!file) {
        alert("Pilih gambar terlebih dahulu!");
        return;
    }

    var img = new Image();

    img.onload = function() {

        var canvas = document.createElement("canvas");
        var ctx = canvas.getContext("2d");

        if (rotateAngle === 90 || rotateAngle === 270) {
            canvas.width = img.height;
            canvas.height = img.width;
        } else {
            canvas.width = img.width;
            canvas.height = img.height;
        }

        ctx.translate(canvas.width / 2, canvas.height / 2);
        ctx.rotate(rotateAngle * Math.PI / 180);

        ctx.drawImage(img, -img.width / 2, -img.height / 2);

        canvas.toBlob(function(blob) {

            if (!blob) {
                alert("Gagal memutar gambar!");
                return;
            }

            if (rotateURL) URL.revokeObjectURL(rotateURL);

            rotateURL = URL.createObjectURL(blob);

            rotatePreview.innerHTML = `
                <img src="${rotateURL}" style="max-width:100%;">
            `;

        }, "image/jpeg", 0.95);
    };

    img.src = URL.createObjectURL(file);
}


rotateLeft.addEventListener("click", function() {
    rotateAngle = (rotateAngle + 270) % 360;
    showRotatedImage();
});

rotateRight.addEventListener("click", function() {
    rotateAngle = (rotateAngle + 90) % 360;
    showRotatedImage();
});

rotate180.addEventListener("click", function() {
    rotateAngle = (rotateAngle + 180) % 360;
    showRotatedImage();
});


rotateDownload.addEventListener("click", function() {

    if (!rotateURL) {
        alert("Putar gambar terlebih dahulu!");
        return;
    }

    var link = document.createElement("a");
    link.href = rotateURL;
    link.download = "FileTools-Rotated.jpg";
    link.click();
});


// ===============================
// CONVERT IMAGE
// ===============================

convertBtn.addEventListener("click", function() {

    if (!file) {
        alert("Pilih gambar terlebih dahulu!");
        return;
    }

    var format = convertFormat.value;
    var img = new Image();

    img.onload = function() {

        var canvas = document.createElement("canvas");
        var ctx = canvas.getContext("2d");

        canvas.width = img.width;
        canvas.height = img.height;

        if (format === "image/jpeg") {
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(0, 0, canvas.width, canvas.height);
        }

        ctx.drawImage(img, 0, 0);

        canvas.toBlob(function(blob) {

            if (!blob) {
                alert("Gagal mengubah format gambar!");
                return;
            }

            if (convertURL) URL.revokeObjectURL(convertURL);

            convertURL = URL.createObjectURL(blob);

            var extension = format.split("/")[1];

            convertPreview.innerHTML = `
                <img src="${convertURL}" style="max-width:100%;">
            `;

            convertDownload.innerHTML = `
                <a href="${convertURL}" download="FileTools-Converted.${extension}">
                    Download ${extension.toUpperCase()}
                </a>
            `;

        }, format, 0.95);
    };

    img.src = URL.createObjectURL(file);
});


// ===============================
// IMAGE TO PDF
// ===============================

pdfBtn.addEventListener("click", function() {

    if (!file) {
        alert("Pilih gambar terlebih dahulu!");
        return;
    }

    if (!window.jspdf) {
        alert("Library PDF belum berhasil dimuat!");
        return;
    }

    var img = new Image();

    img.onload = function() {

        var pdf = new window.jspdf.jsPDF({
            orientation: img.width > img.height ? "landscape" : "portrait",
            unit: "px",
            format: [img.width, img.height]
        });

        var canvas = document.createElement("canvas");
        var ctx = canvas.getContext("2d");

        canvas.width = img.width;
        canvas.height = img.height;

        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.drawImage(img, 0, 0);

        var imageData = canvas.toDataURL("image/jpeg", 0.95);

        pdf.addImage(imageData, "JPEG", 0, 0, img.width, img.height);

        var pdfBlob = pdf.output("blob");

        if (pdfURL) URL.revokeObjectURL(pdfURL);

        pdfURL = URL.createObjectURL(pdfBlob);

        pdfResult.innerHTML = `
            <p>PDF berhasil dibuat!</p>
            <a href="${pdfURL}" download="FileTools-Image.pdf">
                Download PDF
            </a>
        `;
    };

    img.onerror = function() {
        alert("Gambar gagal dibaca!");
    };

    img.src = URL.createObjectURL(file);
});// DARK / LIGHT MODE

var themeToggle = document.getElementById("themeToggle");

themeToggle.addEventListener("click", function() {
    document.body.classList.toggle("light-mode");

    if (document.body.classList.contains("light-mode")) {
        themeToggle.innerHTML = "🌙 Dark Mode";
    } else {
        themeToggle.innerHTML = "☀️ Light Mode";
    }
});