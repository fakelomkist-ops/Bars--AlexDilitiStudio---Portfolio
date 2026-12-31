// Sunflower pack wave 2: voice-note recorder + lead-form helpers.
// Vanilla JS, no build step (legacy public/src pipeline, loaded deferred).
(function () {
    'use strict';

    var MAX_SECONDS = 120;

    // ---- Voice recorder (every [data-voice] block, incl. inside popups) ----
    function initRecorder(root) {
        if (root.dataset.voiceReady) return;
        root.dataset.voiceReady = '1';

        var pathInput = root.querySelector('.js_voice_path');
        var idle = root.querySelector('.voice_idle');
        var rec = root.querySelector('.voice_recording');
        var done = root.querySelector('.voice_done');
        var err = root.querySelector('.voice_error');
        var timerEl = root.querySelector('.js_voice_timer');
        var audioEl = root.querySelector('.js_voice_audio');
        // Saved but not playable back (M58 H23: every upload was 200, every GET 404).
        audioEl.addEventListener('error', function () {
            if (audioEl.getAttribute('src') && typeof window.flTrack === 'function') { try { window.flTrack('voice_play_fail'); } catch (e) {} }
        });

        var mediaRecorder = null;
        var chunks = [];
        var timerId = null;
        var seconds = 0;

        function show(step) {
            [idle, rec, done].forEach(function (el) { el.classList.add('hide'); });
            step.classList.remove('hide');
        }
        function fail(message) {
            err.textContent = message;
            err.classList.remove('hide');
            show(idle);
        }

        root.querySelector('.js_voice_start').addEventListener('click', function () {
            err.classList.add('hide');
            if (!navigator.mediaDevices || !window.MediaRecorder) {
                fail(root.dataset.errUnsupported || 'Voice recording is not supported in this browser — please type your wishes instead.');
                return;
            }
            navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
                var mime = MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm'
                    : (MediaRecorder.isTypeSupported('audio/mp4') ? 'audio/mp4' : '');
                mediaRecorder = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
                chunks = [];
                seconds = 0;
                timerEl.textContent = '0:00';
                mediaRecorder.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
                mediaRecorder.onstop = function () {
                    stream.getTracks().forEach(function (t) { t.stop(); });
                    upload(new Blob(chunks, { type: mediaRecorder.mimeType || 'audio/webm' }));
                };
                mediaRecorder.start();
                show(rec);
                timerId = setInterval(function () {
                    seconds++;
                    timerEl.textContent = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
                    if (seconds >= MAX_SECONDS) stopRecording();
                }, 1000);
            }).catch(function () {
                fail(root.dataset.errBlocked || 'Microphone access was blocked — please type your wishes instead.');
            });
        });

        function stopRecording() {
            clearInterval(timerId);
            if (mediaRecorder && mediaRecorder.state !== 'inactive') mediaRecorder.stop();
        }
        root.querySelector('.js_voice_stop').addEventListener('click', stopRecording);

        function upload(blob) {
            var fd = new FormData();
            var ext = (blob.type.indexOf('mp4') !== -1) ? 'm4a' : 'webm';
            fd.append('voice', blob, 'voice.' + ext);
            // /api/voice_upload sits in the web group, so without the token every upload was a 419
            // (M58 H16: voice_path empty on every paid order since 29.07).
            var meta = document.querySelector('meta[name="csrf-token"]');
            var headers = { Accept: 'application/json' };
            if (meta) headers['X-CSRF-TOKEN'] = meta.content;
            fetch('/api/voice_upload', { method: 'POST', body: fd, headers: headers, credentials: 'same-origin' })
                .then(function (r) { return r.ok ? r.json() : Promise.reject(); })
                .then(function (json) {
                    pathInput.value = json.path;
                    audioEl.src = json.url;
                    show(done);
                })
                .catch(function () {
                    // Success is counted server-side (VoiceUploadController); a 419/422/network
                    // failure never reaches it, so the failure is the one the browser reports.
                    if (typeof window.flTrack === 'function') { try { window.flTrack('voice_upload_fail'); } catch (e) {} }
                    fail(root.dataset.errUpload || 'Could not save the voice note — please try again or type instead.');
                });
        }

        root.querySelector('.js_voice_delete').addEventListener('click', function () {
            pathInput.value = '';
            audioEl.removeAttribute('src');
            show(idle);
        });
    }

    function initAll() {
        document.querySelectorAll('[data-voice]').forEach(initRecorder);
        document.querySelectorAll('.js_lead_page_url').forEach(function (input) {
            input.value = window.location.href.slice(0, 500);
        });
    }
    document.addEventListener('DOMContentLoaded', initAll);

    // ---- Quick order: carry the product context into the popup ----
    document.addEventListener('click', function (e) {
        var trigger = e.target.closest('.js_quick_order');
        if (!trigger) return;
        var popup = document.getElementById('quick-order-popup');
        if (!popup) return;
        var productInput = popup.querySelector('.js_quick_product');
        var nameEl = popup.querySelector('.js_quick_product_name');
        var formInput = popup.querySelector('.js_lead_form');
        var id = trigger.getAttribute('data-product') || '';
        var name = trigger.getAttribute('data-name') || '';
        productInput.value = id;
        // Which button opened the popup — the product card or the basket. Told to the CRM outright
        // so the leads queue doesn't have to guess the source from the page address.
        if (formInput) formInput.value = trigger.getAttribute('data-form') || 'quick_other';
        if (name) {
            nameEl.textContent = 'About: ' + name;
            nameEl.style.display = '';
        } else {
            nameEl.textContent = '';
            nameEl.style.display = 'none';
        }
    });
})();
