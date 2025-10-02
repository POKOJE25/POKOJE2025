let video;
let userVideoSource = true; // true = webcam, false = upload
let detailStep;
let thresholdVal = 175;
let isMobileDevice;
let facingMode = 'user';
let videoPlaying = true;
let screenshotImage;
let uploadBtn, uploadInput, webcamBtn, camMobileBtn;
let isVideoReady = false;

function isMobile() {
  return /Android|iPhone|iPad|iPod|Opera Mini|IEMobile|WPDesktop/i.test(navigator.userAgent) || window.innerWidth <= 540;
}

function startVideo(cameraFacing) {
  isVideoReady = false;
  if (video) video.remove();

  if (isMobileDevice) {
    const vidHeight = 320;
    const vidWidth = Math.round(vidHeight * window.innerWidth / window.innerHeight);
    video = createCapture({
      video: {
        facingMode: cameraFacing,
        width: vidWidth,
        height: vidHeight
      },
      audio: false
    }, () => {
      videoPlaying = true;
      screenshotImage = null;
    });
    video.size(vidWidth, vidHeight);
  } else {
    video = createCapture({
      video: {
        facingMode: cameraFacing,
        width: window.innerWidth,
        height: window.innerHeight
      },
      audio: false
    }, () => {
      videoPlaying = true;
      screenshotImage = null;
    });
    video.size(window.innerWidth, window.innerHeight);
  }
  video.hide();

  let checkInterval = setInterval(() => {
    if (video.width > 0 && video.height > 0) {
      isVideoReady = true;
      clearInterval(checkInterval);
    }
  }, 100);
  userVideoSource = true;
}

function setup() {
  isMobileDevice = isMobile();
  pixelDensity(isMobileDevice ? 1 : 2);
  frameRate(60);

  createCanvas(windowWidth, windowHeight);
  detailStep = isMobileDevice ? 2 : 1;

  if (!isMobileDevice) {
    uploadBtn = createButton('nahrát video');
    uploadBtn.position(width - 220, height - 50);
    uploadBtn.style('background', 'rgba(255,255,255,0.85)');
    uploadBtn.style('border', 'none');
    uploadBtn.style('padding', '8px 14px');
    uploadBtn.style('border-radius', '10px');
    uploadBtn.style('color', '#444');
    uploadBtn.style('font-size', '16px');
    uploadBtn.style('cursor', 'pointer');
    uploadBtn.style('box-shadow', '0 1px 6px rgba(0,0,0,0.12)');
    uploadBtn.style('font-family', 'sans-serif');
    uploadBtn.mousePressed(() => uploadInput.elt.click());

    uploadInput = createFileInput(handleVideoFile);
    uploadInput.hide();

    webcamBtn = createButton('webkamera');
    webcamBtn.position(width - 110, height - 50);
    webcamBtn.style('background', 'rgba(255,255,255,0.85)');
    webcamBtn.style('border', 'none');
    webcamBtn.style('padding', '8px 14px');
    webcamBtn.style('border-radius', '10px');
    webcamBtn.style('color', '#444');
    webcamBtn.style('font-size', '16px');
    webcamBtn.style('cursor', 'pointer');
    webcamBtn.style('box-shadow', '0 1px 6px rgba(0,0,0,0.12)');
    webcamBtn.style('font-family', 'sans-serif');
    webcamBtn.mousePressed(() => {
      if (!userVideoSource) {
        if (video) video.remove();
        startVideo(facingMode);
      }
    });
  } else {
    camMobileBtn = createButton('');
    camMobileBtn.html('<svg width="28" height="28" viewBox="0 0 28 28"><polyline points="7 7 14 3 21 7" fill="none" stroke="#555" stroke-width="2"/><polyline points="21 21 14 25 7 21" fill="none" stroke="#555" stroke-width="2"/></svg>');
    camMobileBtn.position(width - 55, height - 55);
    camMobileBtn.style('background','rgba(255,255,255,0.9)');
    camMobileBtn.style('border','none');
    camMobileBtn.style('padding','6px');
    camMobileBtn.style('width','44px');
    camMobileBtn.style('height','44px');
    camMobileBtn.style('border-radius','50%');
    camMobileBtn.style('box-shadow','0 2px 7px rgba(0,0,0,0.15)');
    camMobileBtn.style('cursor','pointer');
    camMobileBtn.style('z-index', '100');
    camMobileBtn.mousePressed(() => {
      facingMode = facingMode === 'user' ? 'environment' : 'user';
      startVideo(facingMode);
    });
  }

  startVideo(facingMode);
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);

  if (!isMobileDevice) {
    uploadBtn.position(width - 220, height - 50);
    webcamBtn.position(width - 110, height - 50);
  } else if (camMobileBtn) {
    camMobileBtn.position(width - 55, height - 55);
  }

  if (isMobileDevice) {
    detailStep = 2;
    const vidHeight = 320;
    const vidWidth = Math.round(vidHeight * window.innerWidth / window.innerHeight);
    if (video) video.size(vidWidth, vidHeight);
  } else {
    detailStep = userVideoSource ? 1 : 2;
    if (video) video.size(windowWidth, windowHeight);
  }
}

function handleVideoFile(file) {
  if (file.type === 'video') {
    if (video) video.remove();
    video = createVideo([file.data], () => {
      video.volume(0);
      video.loop();
      videoPlaying = true;
      screenshotImage = null;
      userVideoSource = false;
      video.hide();

      // Dynamicky zvolíme detailStep i frame rate podle rozměrů videa
      detailStep = Math.max(2, Math.round((video.width + video.height) / 650));
      frameRate(30);
      resizeUploadedVideo();
      isVideoReady = true;
    });

    let checkInterval = setInterval(() => {
      if (video && video.width > 0 && video.height > 0) {
        isVideoReady = true;
        clearInterval(checkInterval);
      }
    }, 100);
  }
}

function resizeUploadedVideo() {
  if (!video) return;
  if (isMobileDevice) {
    const vidHeight = 320;
    const vidWidth = Math.round(vidHeight * window.innerWidth / window.innerHeight);
    video.size(vidWidth, vidHeight);
  } else {
    video.size(window.innerWidth, window.innerHeight);
  }
}

function cropParams(vw, vh, cw, ch) {
  let vAspect = vw / vh;
  let cAspect = cw / ch;
  if (cAspect > vAspect) {
    let cropH = vw / cAspect;
    let y = (vh - cropH) / 2;
    return {sx: 0, sy: y, sw: vw, sh: cropH};
  } else {
    let cropW = vh * cAspect;
    let x = (vw - cropW) / 2;
    return {sx: x, sy: 0, sw: cropW, sh: vh};
  }
}

function draw() {
  background('#9361ff');

  if (screenshotImage) {
    image(screenshotImage, 0, 0, width, height);
    return;
  }
  if (!video) return;
  if (!isVideoReady || video.width === 0 || video.height === 0) return;

  video.loadPixels();
  if (!video.pixels || video.pixels.length < 4) return;
  loadPixels();

  // --- Crop na mobilu ---
  let useCrop = false;
  let crop;
  if (isMobileDevice) {
    useCrop = true;
    crop = cropParams(video.width, video.height, width, height);
  } else {
    crop = {sx: 0, sy: 0, sw: video.width, sh: video.height};
  }

  let w = useCrop ? crop.sw : video.width;
  let h = useCrop ? crop.sh : video.height;
  let pixelsSource = video.pixels;

  if (useCrop) {
    let tempImg = createImage(w, h);
    tempImg.loadPixels();
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        let src = ((y + crop.sy) * video.width + (x + crop.sx)) * 4;
        let dst = (y * w + x) * 4;
        tempImg.pixels[dst] = video.pixels[src];
        tempImg.pixels[dst + 1] = video.pixels[src + 1];
        tempImg.pixels[dst + 2] = video.pixels[src + 2];
        tempImg.pixels[dst + 3] = video.pixels[src + 3];
      }
    }
    tempImg.updatePixels();
    pixelsSource = tempImg.pixels;
  }

  // Výpočet scale a offset:
  let scale, offsetX = 0, offsetY = 0;
  if (isMobileDevice) {
    scale = Math.min(height / h, width / w);
    offsetX = (width - w * scale) / 2;
    offsetY = (height - h * scale) / 2;
  } else {
    const scaleX = width / w;
    const scaleY = height / h;
    scale = Math.min(scaleX, scaleY);
    if (scaleX < scaleY) {
      offsetY = (height - h * scale) / 2;
    } else {
      offsetX = (width - w * scale) / 2;
    }
  }

  noStroke();
  fill('#ff5642');
  for (let y = 1; y < h - 1; y += detailStep) {
    for (let x = 1; x < w - 1; x += detailStep) {
      let mx = w - x - 1;
      let idx = (y * w + mx) * 4;
      let r = pixelsSource[idx];
      let g = pixelsSource[idx + 1];
      let b = pixelsSource[idx + 2];
      let bright = r * 0.4 + g * 0.4 + b * 0.2;
      if (bright > thresholdVal) {
        rect(offsetX + x * scale, offsetY + y * scale, detailStep * scale, detailStep * scale);
      }
    }
  }

  stroke('#ffff00');
  strokeWeight(0.7);
  noFill();
  for (let y = 1; y < h - 1; y += detailStep) {
    for (let x = 1; x < w - 1; x += detailStep) {
      let mx = w - x - 1;
      let idx = (y * w + mx) * 4;
      let r = pixelsSource[idx];
      let g = pixelsSource[idx + 1];
      let b = pixelsSource[idx + 2];
      let bright = r * 0.4 + g * 0.4 + b * 0.2;
      if (bright > thresholdVal) {
        let edge = false;
        const neighbors = [
          [mx - 1, y],
          [mx + 1, y],
          [mx, y - 1],
          [mx, y + 1]
        ];
        for (let i = 0; i < neighbors.length; i++) {
          let nx = neighbors[i][0];
          let ny = neighbors[i][1];
          if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
          let nidx = (ny * w + nx) * 4;
          let nr = pixelsSource[nidx];
          let ng = pixelsSource[nidx + 1];
          let nb = pixelsSource[nidx + 2];
          let nbright = nr * 0.4 + ng * 0.4 + nb * 0.2;
          if (nbright <= thresholdVal) {
            edge = true;
            break;
          }
        }
        if (edge) {
          rect(offsetX + x * scale, offsetY + y * scale, detailStep * scale, detailStep * scale);
        }
      }
    }
  }
}
