import json
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'analysis'))
import build_dialect_reconstruction as rec
import period_mobility as mobility


class MobilityTests(unittest.TestCase):
    def test_local_only(self):
        kinds = ['documented', 'none', 'none', 'statement']
        gaps = [200., 200., 200.]
        src = rec.forward_backward(kinds, gaps)
        def adjusted(i, event):
            return mobility.adjust(kinds, gaps, 600, rec.forward_backward, {(1, 8): event}, i, src)
        dest = adjusted(8, {'move': 1})
        self.assertLess(dest[1], src[1])
        self.assertEqual(dest[:1]+dest[2:], src[:1]+src[2:])
        self.assertEqual(src, adjusted(7, {'move': 1}))
        self.assertEqual(dest, adjusted(8, {'move': 1, 'overlap': .5}))
        kinds[1] = 'statement'
        self.assertEqual(src, adjusted(8, {'move': 1}))

    def test_events_across_period_boundaries(self):
        data = json.loads((ROOT/'data/dialect-reconstruction.json').read_text('utf8'))
        by_event = {}
        for area in data['areas']:
            for pid, row in area['periods'].items():
                for move in row.get('migration', []):
                    self.assertLessEqual(move['units'], row['proxy']+row['inferred'])
                    by_event.setdefault(move['id'], set()).add(pid)
        self.assertEqual(by_event['weijin-move'], {'weijin','nanbeichao'})
        self.assertEqual(by_event['mingqing-move'], {'ming','qing'})
        self.assertEqual(by_event['song-move'], {'nansong'})
        self.assertNotIn('weijin-move-taishan', by_event)


if __name__ == '__main__':
    unittest.main()
