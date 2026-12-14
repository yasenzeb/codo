# -*- coding: utf-8 -*-
"""Audio for one order's voice note.

Nothing here talks to a text or speech service: the voice note is produced outside the
site (by the order watcher) and pushed in through /api/admin/orders/<id>/deliver. This
module only takes the uploaded bytes, works out what they are, keeps a copy small enough
to store, and reports how long it plays.

The bytes are kept in the order store under the order's own key and are served only
through /api/order/<id>/voice, which needs that order's token (or the admin session).
"""
import io
import wave

MAX_BYTES = 6 * 1024 * 1024
DEFAULT_MIME = "audio/mpeg"


def _wav_parts(wav_bytes):
    with wave.open(io.BytesIO(wav_bytes), "rb") as handle:
        return (
            handle.readframes(handle.getnframes()),
            handle.getframerate(),
            handle.getnchannels(),
            handle.getsampwidth(),
            handle.getnframes(),
        )


def wav_duration(wav_bytes):
    try:
        _pcm, rate, _channels, _width, frames = _wav_parts(wav_bytes)
        if rate:
            return frames / float(rate)
    except Exception:
        pass
    return 0.0


def compress_wav(wav_bytes):
    """MP3 when lameenc is installed (a fraction of the size), otherwise the WAV itself."""
    duration = wav_duration(wav_bytes)
    try:
        import lameenc
    except Exception:
        return wav_bytes, "audio/wav", duration
    try:
        pcm, rate, channels, width, _frames = _wav_parts(wav_bytes)
        if width != 2:
            return wav_bytes, "audio/wav", duration
        encoder = lameenc.Encoder()
        encoder.set_bit_rate(48)
        encoder.set_in_sample_rate(rate)
        encoder.set_channels(channels)
        encoder.set_quality(2)
        mp3 = bytes(encoder.encode(pcm)) + bytes(encoder.flush())
        if len(mp3) < 1000:
            return wav_bytes, "audio/wav", duration
        return mp3, "audio/mpeg", duration
    except Exception:
        return wav_bytes, "audio/wav", duration


def sniff(data):
    """(mime, is_wav) from the first bytes. Anything we cannot play is refused."""
    if not data or len(data) < 200:
        return "", False
    head = data[:12]
    if head[:4] == b"RIFF" and data[8:12] == b"WAVE":
        return "audio/wav", True
    if head[:3] == b"ID3" or (head[0] == 0xFF and (head[1] & 0xE0) == 0xE0):
        return "audio/mpeg", False
    if head[:4] == b"OggS":
        return "audio/ogg", False
    if head[:4] == b"fLaC":
        return "audio/flac", False
    if head[4:8] == b"ftyp":
        return "audio/mp4", False
    if head[:4] == b"\x1a\x45\xdf\xa3":
        return "audio/webm", False
    return "", False


def prepare_upload(data):
    """(audio_bytes, mime, duration_seconds). Raises ValueError for anything unplayable."""
    if not isinstance(data, (bytes, bytearray)) or not data:
        raise ValueError("empty audio")
    data = bytes(data)
    if len(data) > MAX_BYTES:
        raise ValueError("audio too large")
    mime, is_wav = sniff(data)
    if not mime:
        raise ValueError("unknown audio format")
    if is_wav:
        return compress_wav(data)
    return data, mime, 0.0
