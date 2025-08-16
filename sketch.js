 let state = 0;
      let start;
      let grid = 10;
      let d = 0;
      let pg;
      let capture;
      let a = 0;
      let hasPlayed = false;
      let isFront = true; 
      let lastTap = 0;    

      function setup() {
        pixelDensity(1);
        createCanvas(windowWidth, windowHeight, WEBGL);

        start = createVector(width / 2, height / 2);
        ellipseMode(CENTER);
        pg = createGraphics(width, height);
        pg.pixelDensity(1);

        // start with front camera
        initCapture('user');
      }

      function initCapture(facingMode) {
     
        if (capture && capture.elt && capture.elt.srcObject) {
          try { capture.elt.srcObject.getTracks().forEach(t => t.stop()); } catch(e){}
          try { capture.remove(); } catch(e){}
        }
        capture = createCapture({
          video: {
            facingMode: { ideal: facingMode },
            width: { ideal: 1280 },
            height: { ideal: 720 }
          },
          audio: false
        });
        capture.size(width, height);
        capture.hide();
        capture.elt.setAttribute('playsinline', '');
        capture.elt.muted = true;
        capture.elt.autoplay = true;
       
        capture.elt.onloadeddata = () => ensureVideoPlays();
      }

      function switchCamera() {
        isFront = !isFront;
        initCapture(isFront ? 'user' : 'environment');
      }

      function draw() {
        if (capture?.elt && capture.elt.readyState >= 2) {
          pg.push();
          pg.imageMode(CORNER);
          if (isFront) {
           
            pg.translate(pg.width, 0);
            pg.scale(-1, 1);
          }
          pg.image(capture, 0, 0, pg.width, pg.height);
          pg.pop();
        }

        background(220);

        push();
        imageMode(CENTER);
        image(pg, 0, 0, width, height);
        pop();

        const p = getPointer();

        if (state === 1 && p) {
          d = dist(start.x, start.y, p.x, p.y);
        }

        if (state > 0) {
          texture(pg);
          textureMode(NORMAL);
          const step = 50;

          translate(start.x - width / 2, start.y - height / 2);

          if (state < 2 && p) {
            a = atan2(p.y - start.y, p.x - start.x);
          }

          for (let i = grid; i > 0; i--) {
            rotate((a - PI / 6) / i);
            const d2 = map(i, 0, grid, 0, d * 2);
            if (state === 1) { stroke(255, 255, 0); } else { noStroke(); }

            beginShape();
            for (let t = 0; t < TWO_PI; t += TWO_PI / step) {
              const vx = d2 * cos(t);
              const vy = d2 * sin(t);
              const u = map(start.x + vx, 0, width, 0, 1);
              const v = map(start.y + vy, 0, height, 0, 1);
              vertex(vx, vy, u, v);
            }
            endShape(CLOSE);
          }
        }
      }

      function getPointer() {
        if (touches && touches.length > 0) {
          return { x: touches[0].x, y: touches[0].y };
        }
        return { x: mouseX, y: mouseY };
      }

      function ensureVideoPlays() {
        if (capture && capture.elt && typeof capture.elt.play === 'function') {
          const p = capture.elt.play();
          if (p && typeof p.catch === 'function') { p.catch(()=>{}); }
          hasPlayed = true;
        }
      }

      // Desktop
      function mousePressed() {
        ensureVideoPlays();
        state = 1;
        start.set(mouseX, mouseY);
      }
      function mouseReleased() { state = 2; }

      // Mob touch with double-tap cam togz
      function touchStarted() {
        const now = (typeof performance !== 'undefined' ? performance.now() : Date.now());
        const delta = now - lastTap;
        lastTap = now;

        if (delta > 0 && delta < 300) { // double-tap detected
          switchCamera();
          return false; 
        }

        ensureVideoPlays();
        if (touches.length > 0) {
          state = 1;
          start.set(touches[0].x, touches[0].y);
        }
        return false;
      }
      function touchMoved() { return false; }
      function touchEnded() { state = 2; return false; }

      function windowResized() {
        resizeCanvas(windowWidth, windowHeight);
        pg = createGraphics(width, height);
        pg.pixelDensity(1);
        if (capture) capture.size(width, height);
      }