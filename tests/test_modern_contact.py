import json
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT/'analysis'))
import build_modern_contact as contact


class TestModern(unittest.TestCase):
    def test_normalized_edit_distance(self):
        self.assertEqual(contact.distance('ka','ka'),0)
        self.assertAlmostEqual(contact.distance('ka','kat'),1/3)
        self.assertEqual(contact.distance('á','a\u0301'),0)
        self.assertEqual(contact.distance('a¹','a²'),.5)

    def test_same_written_form(self):
        forms = {c:{'甲':{'ka'}} for c in range(50)}
        pairs = {c:{'乙':{'ka'}} for c in range(50)}
        self.assertEqual(contact.compare(forms,pairs),[50,50,0,None])
        self.assertEqual(contact.compare(forms,forms),[50,0,50,0.0])
        self.assertIsNone(contact.compare({},{}))

    def test_atlas_membership(self):
        data = json.loads(contact.TARGET.read_text(encoding='utf8'))
        units = {u['id']:u for u in contact.geo._load_atlas()['units']}
        for key, (kind, others, ref) in data['counties'].items():
            self.assertEqual(units[key]['geoLevel'], 'district')
            groups = contact.groups(units[key])
            self.assertFalse(set(others)&groups)
            self.assertEqual(kind, 2 if len(groups)>1 else int(bool(others)))
            if ref is not None:
                a,b,n,changed,shared,ipa,source = data['pairs'][ref]
                self.assertNotEqual(a,b)
                self.assertLessEqual(shared + changed, n)
                self.assertIn(source, ('liu2007','beida1964'))
                if ipa is not None:
                    self.assertGreaterEqual(shared,contact.MIN_IPA)
                    self.assertTrue(0 <= ipa <= 100)


if __name__=='__main__':
    unittest.main()
