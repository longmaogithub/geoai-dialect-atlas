import sys
import unittest
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1]/"analysis"))
import period_routes as r


class RouteTests(unittest.TestCase):
    def test_han_river_switch(self):
        self.assertTrue(r.edge(2,0,"xihan")[1])
        self.assertFalse(r.edge(2,0,"donghan")[1])
        self.assertTrue(r.edge(4,0,"donghan")[1])
        self.assertFalse(r.edge(4,0,"xihan")[1])
        self.assertLess(r.edge(17,0,"xihan")[0], r.edge(1,0,"xihan")[0])
        self.assertLess(r.edge(8,0,"xihan")[0], 1)
        self.assertEqual(r.edge(9,0,"xihan")[0], r.edge(1,0,"xihan")[0])

    def test_range_and_canal(self):
        self.assertLess(r.edge(32,1,"xihan")[0], r.edge(0,1,"xihan")[0])
        self.assertLess(r.edge(0,.3,"xihan")[0], r.edge(0,1,"xihan")[0])
        self.assertEqual(r.edge(64,0,"beisong")[2], ["bian"])
        self.assertEqual(r.edge(64,0,"yuan")[2], [])
        self.assertEqual(r.edge(256,0,"yuan")[2], ["north"])
        self.assertEqual(r.edge(512,0,"ming")[2], ["fu"])

    def test_observed_cells_stay_fixed(self):
        kernel = {0:[(1,.9)],1:[(0,.9),(2,.1)],2:[(1,.1)]}
        s = r.smooth({0:.9,1:.55},{0},kernel,.2)
        self.assertEqual(s[0],.9)
        self.assertGreater(s[1],.55)
        self.assertNotIn(2,s)


if __name__ == '__main__':
    unittest.main()
