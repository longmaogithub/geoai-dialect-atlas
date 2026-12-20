"""Leave one Han county list out. Compare route scenarios, with fixed historical anchors."""
from unittest.mock import patch
import build_xihan_simulation as han


def evaluate():
    board = han.geo.load_board()
    links = han.rec.build_adjacency(board)
    full, flags, centres = han.build_edges(board, links)
    plain = {(i,j): centres[i].distance(centres[j]) for i,j in full}
    scopes = han.geo.resolve_county_list(han.load_json(han.DATA / "historical-region-counties.json"), board)
    areas = {r["id"]:r["track"] for r in han.load_json(han.DATA/"feature-evidence.json")["records"]
             if r["periodId"] == "xihan" and r["id"] in scopes}
    conflict = set.union(*(scopes[i]&scopes[j] for i in areas for j in areas if i != j))
    result = {}

    # Score unsimplified cells, skipping the expensive display geometry.
    def capture(model, extents):
        result.update(extents)
        return [], {k:i for i,k in enumerate(extents)}

    with patch.object(han.geo, "load_board", return_value=board), \
            patch.object(han.rec, "build_adjacency", return_value=links), \
            patch.object(han.rec, "pack_shapes", side_effect=capture):
        for name,cost in [("distance",plain),("routes",full)]:
            intersection = union = 0
            for omitted,area in areas.items():
                training = {k:v for k,v in scopes.items() if k != omitted}
                result.clear()
                with patch.object(han.geo, "resolve_county_list", return_value=training), \
                        patch.object(han, "build_edges", return_value=(cost,flags,centres)):
                    han.build()
                actual = scopes[omitted]-conflict
                estimate = result.get((area,"xihan"),set())-conflict
                intersection += len(estimate & actual)
                union += len(estimate | actual)
                print(name,area,len(estimate & actual),len(estimate | actual))
            print(name,"IoU",intersection,union,intersection/union)


if __name__ == "__main__":
    evaluate()
