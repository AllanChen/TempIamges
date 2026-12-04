import tempfile
import unittest
from pathlib import Path
from unittest.mock import MagicMock, patch

import main as widget


VIDEO = "https://video.twimg.com/example.mp4?tag=29"
PHOTO = "https://pbs.twimg.com/example.jpg"


def response(chunks=(), **headers):
    result = MagicMock()
    result.__enter__.return_value = result
    result.headers = headers
    result.iter_content.return_value = iter(chunks)
    return result


class DownloadTests(unittest.TestCase):
    def setUp(self):
        directory = tempfile.TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        self.directory = Path(directory.name)
        self.enterContext(patch.object(widget, "MAX_BYTES", 4))

    def download(self, media, responses):
        with patch.object(widget, "resolve_media", return_value=media), \
             patch.object(widget.requests, "get", side_effect=responses) as get:
            outputs = widget.run_download("12345", self.directory)
            self.assertEqual(get.call_count, len(media))
            return outputs

    def test_large_header_returns_link_and_preserves_other_media(self):
        large = response(**{"Content-Length": "5"})
        outputs = self.download([("video", VIDEO), ("image", PHOTO)], [large, response([b"jpg"])])
        self.assertEqual(outputs[0], {"type": "video", "url": VIDEO})
        large.iter_content.assert_not_called()
        self.assertEqual(Path(outputs[1]["path"]).read_bytes(), b"jpg")
        self.assertEqual(list(self.directory.iterdir()), [Path(outputs[1]["path"])])

    def test_stream_over_limit_discards_partial_video(self):
        for headers in ({}, {"Content-Length": "3"}):
            with self.subTest(headers=headers):
                outputs = self.download([("video", VIDEO)], [response([b"abc", b"de"], **headers)])
                self.assertEqual(outputs, [{"type": "video", "url": VIDEO}])
                self.assertEqual(list(self.directory.iterdir()), [])

    def test_video_at_limit_is_a_file(self):
        outputs = self.download([("video", VIDEO)], [response([b"abcd"], **{"Content-Length": "4"})])
        self.assertEqual(outputs[0]["type"], "video")
        self.assertEqual(Path(outputs[0]["path"]).read_bytes(), b"abcd")

    def test_oversized_image_retains_error(self):
        with self.assertRaises(widget.MediaTooLargeError):
            self.download([("image", PHOTO)], [response([b"abcde"])])
        self.assertEqual(list(self.directory.iterdir()), [])
