// --- third-party packages ---
import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState
} from 'react';
import { Button } from 'react-bootstrap';
import { MdZoomIn, MdZoomOut } from 'react-icons/md';

// --- other modules ---
import CommonModal from '@accounting/components/common/CommonModal';
import { notifyError } from '@accounting/utils/customToast';

// --- local ---
import useObjectUrl from './useObjectUrl';
import styles from './UserPictures.module.css';

const MAX_ZOOM = 4;
const ZOOM_STEP = 0.2;
const WHEEL_ZOOM_SPEED = 0.0015;
const KEY_PAN_PX = 10;
const JPEG_QUALITY = 0.9;

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

/**
 * The crop, in the image's own pixels. At zoom 1 it is the largest box of the
 * target aspect that fits inside the image, so the picture always covers the
 * frame; zooming in shrinks it. Kept independent of the on-screen frame, so a
 * resize mid-edit only changes the drawing scale.
 */
const cropSize = (image, aspect, zoom) => {
  const width = Math.min(image.width, image.height * aspect) / zoom;
  return { width, height: width / aspect };
};

/** `view` = zoom + crop centre. Clamped so no empty edge can be framed. */
const clampView = (view, image, aspect) => {
  const zoom = clamp(view.zoom, 1, MAX_ZOOM);
  const { width, height } = cropSize(image, aspect, zoom);
  return {
    zoom,
    x: clamp(view.x, width / 2, image.width - width / 2),
    y: clamp(view.y, height / 2, image.height - height / 2)
  };
};

const CropEditor = ({ file, picture, onApply, onCancel }) => {
  const { kind, label, aspect, round, outputWidth, outputHeight, fileName } =
    picture;
  const sourceUrl = useObjectUrl(file);
  const frameRef = useRef(null);
  const imageRef = useRef(null);
  const dragRef = useRef(null);
  const scaleRef = useRef(0);
  const [image, setImage] = useState(null);
  const [view, setView] = useState(null);
  const [frameWidth, setFrameWidth] = useState(0);
  const [loadFailed, setLoadFailed] = useState(false);
  const [isApplying, setIsApplying] = useState(false);

  useLayoutEffect(() => {
    const node = frameRef.current;
    if (!node) return undefined;
    const measure = () => setFrameWidth(node.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const updateView = useCallback(
    (recipe) =>
      setView((current) =>
        current && image ? clampView(recipe(current), image, aspect) : current
      ),
    [image, aspect]
  );

  const zoomBy = useCallback(
    (delta) =>
      updateView((current) => ({ ...current, zoom: current.zoom + delta })),
    [updateView]
  );

  // Wheel zoom needs a NON-passive native listener: React's onWheel is
  // passive, so it could not stop the dialog scrolling under the cursor.
  useEffect(() => {
    const node = frameRef.current;
    if (!node) return undefined;
    const handleWheel = (event) => {
      event.preventDefault();
      const factor = Math.exp(-event.deltaY * WHEEL_ZOOM_SPEED);
      updateView((current) => ({ ...current, zoom: current.zoom * factor }));
    };
    node.addEventListener('wheel', handleWheel, { passive: false });
    return () => node.removeEventListener('wheel', handleWheel);
  }, [updateView]);

  const size = image && view ? cropSize(image, aspect, view.zoom) : null;
  const scale = size && frameWidth ? frameWidth / size.width : 0;
  scaleRef.current = scale;

  const handleLoad = (event) => {
    const { naturalWidth: width, naturalHeight: height } = event.currentTarget;
    if (!width || !height) {
      setLoadFailed(true);
      return;
    }
    setImage({ width, height });
    setView({ zoom: 1, x: width / 2, y: height / 2 });
  };

  const handlePointerDown = (event) => {
    if (!scale || (event.pointerType === 'mouse' && event.button !== 0)) return;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    dragRef.current = {
      id: event.pointerId,
      lastX: event.clientX,
      lastY: event.clientY
    };
  };

  // Dragging moves the PICTURE, so the crop centre moves the opposite way.
  // Applied as a delta from the last move, so pushing past an edge and back
  // has no dead zone.
  const handlePointerMove = (event) => {
    const drag = dragRef.current;
    if (!drag || drag.id !== event.pointerId || !scaleRef.current) return;
    const dx = (event.clientX - drag.lastX) / scaleRef.current;
    const dy = (event.clientY - drag.lastY) / scaleRef.current;
    drag.lastX = event.clientX;
    drag.lastY = event.clientY;
    updateView((current) => ({
      ...current,
      x: current.x - dx,
      y: current.y - dy
    }));
  };

  const endDrag = (event) => {
    if (dragRef.current?.id === event.pointerId) dragRef.current = null;
  };

  const handleKeyDown = (event) => {
    if (!scale) return;
    const step = (event.shiftKey ? KEY_PAN_PX * 5 : KEY_PAN_PX) / scale;
    const pan = {
      ArrowLeft: [step, 0],
      ArrowRight: [-step, 0],
      ArrowUp: [0, step],
      ArrowDown: [0, -step]
    }[event.key];
    if (pan) {
      event.preventDefault();
      updateView((current) => ({
        ...current,
        x: current.x + pan[0],
        y: current.y + pan[1]
      }));
    } else if (event.key === '+' || event.key === '=') {
      event.preventDefault();
      zoomBy(ZOOM_STEP);
    } else if (event.key === '-' || event.key === '_') {
      event.preventDefault();
      zoomBy(-ZOOM_STEP);
    }
  };

  const handleApply = () => {
    const element = imageRef.current;
    if (!element || !size || isApplying) return;
    const canvas = document.createElement('canvas');
    canvas.width = outputWidth;
    canvas.height = outputHeight;
    const context = canvas.getContext('2d');
    if (!context) return;
    // JPEG has no transparency: a white backing keeps a transparent PNG from
    // coming out black.
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, outputWidth, outputHeight);
    context.imageSmoothingQuality = 'high';
    context.drawImage(
      element,
      view.x - size.width / 2,
      view.y - size.height / 2,
      size.width,
      size.height,
      0,
      0,
      outputWidth,
      outputHeight
    );
    setIsApplying(true);
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          setIsApplying(false);
          notifyError(`The ${label} could not be prepared. Try another image.`);
          return;
        }
        // Stays "applying": success closes the dialog, and a second click
        // during its fade-out must not apply again.
        onApply(
          new File([blob], fileName, {
            type: 'image/jpeg',
            lastModified: Date.now()
          })
        );
      },
      'image/jpeg',
      JPEG_QUALITY
    );
  };

  const imageStyle = scale
    ? {
        width: image.width * scale,
        height: image.height * scale,
        transform: `translate(${frameWidth / 2 - view.x * scale}px, ${
          frameWidth / aspect / 2 - view.y * scale
        }px)`
      }
    : { visibility: 'hidden' };

  return (
    <>
      <div
        ref={frameRef}
        className={`${styles.cropFrame} ${round ? styles.cropFrameRound : ''}`}
        style={{ aspectRatio: aspect }}
        tabIndex={0}
        role="group"
        aria-label={`Position the ${label}. Drag or use the arrow keys to move it, plus and minus to zoom.`}
        data-testid={`crop-${kind}-frame`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onKeyDown={handleKeyDown}>
        {sourceUrl && !loadFailed && (
          <img
            ref={imageRef}
            className={styles.cropImage}
            src={sourceUrl}
            alt=""
            draggable={false}
            style={imageStyle}
            onLoad={handleLoad}
            onError={() => setLoadFailed(true)}
          />
        )}
        <span
          className={`${styles.cropMask} ${round ? styles.cropMaskRound : ''}`}
          aria-hidden="true"
        />
        {loadFailed && (
          <p className={styles.cropError} role="alert">
            This image could not be opened. Try a JPG or PNG file.
          </p>
        )}
      </div>

      <p className={styles.cropHint}>
        Drag to reposition. Scroll, or use the slider, to zoom.
      </p>

      <div className={styles.zoomRow}>
        <button
          type="button"
          className={styles.zoomButton}
          onClick={() => zoomBy(-ZOOM_STEP)}
          disabled={!view || view.zoom <= 1}
          aria-label="Zoom out">
          <MdZoomOut size={22} />
        </button>
        <input
          type="range"
          className="form-range"
          min={1}
          max={MAX_ZOOM}
          step={0.01}
          value={view?.zoom ?? 1}
          disabled={!view}
          aria-label="Zoom"
          data-testid={`crop-${kind}-zoom`}
          onChange={(event) => {
            const zoom = Number(event.target.value);
            updateView((current) => ({ ...current, zoom }));
          }}
        />
        <button
          type="button"
          className={styles.zoomButton}
          onClick={() => zoomBy(ZOOM_STEP)}
          disabled={!view || view.zoom >= MAX_ZOOM}
          aria-label="Zoom in">
          <MdZoomIn size={22} />
        </button>
      </div>

      <div className="d-flex justify-content-end gap-2 mt-3">
        {/* Themed .btn-secondary (as AssetBarcodeModal): outline-secondary's
            text all but disappears on the dark modal. */}
        <Button
          variant="secondary"
          onClick={onCancel}
          data-testid={`crop-${kind}-cancel`}>
          Cancel
        </Button>
        <Button
          variant="primary"
          onClick={handleApply}
          disabled={!view || isApplying}
          data-testid={`crop-${kind}-apply`}>
          {isApplying ? 'Applying...' : 'Apply'}
        </Button>
      </div>
    </>
  );
};

/**
 * Facebook-style crop dialog: drag to reposition, zoom with the slider, wheel
 * or +/-; a round mask for a profile picture. Apply hands back a File of the
 * crop at the picture's fixed output size.
 *
 * `request` = `{ id, file, picture }` (picture from USER_PICTURE), or null when
 * closed. A new `id` starts a fresh editor even for the same file.
 */
const ImageCropModal = ({ request, onApply, onCancel }) => {
  // Keep the last request while the dialog fades out so it does not empty
  // itself mid-animation; the modal unmounts its body once it has closed.
  const [lastRequest, setLastRequest] = useState(request);
  if (request && request !== lastRequest) setLastRequest(request);
  const shown = request ?? lastRequest;

  return (
    <CommonModal
      show={Boolean(request)}
      onClose={onCancel}
      title={shown ? `Crop ${shown.picture.label}` : ''}
      showCloseButton
      closeOnEscape
      // A wide banner needs the widest dialog, or its frame is a thin strip.
      size={shown?.picture?.aspect > 1 ? 'xl' : 'md'}
      testId="image-crop-modal">
      {shown && (
        <CropEditor
          key={shown.id}
          file={shown.file}
          picture={shown.picture}
          onApply={onApply}
          onCancel={onCancel}
        />
      )}
    </CommonModal>
  );
};

export default ImageCropModal;
