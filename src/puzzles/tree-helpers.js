// Python shared by the tree puzzles (src/puzzles/tree.js): a Node class, a builder from LeetCode's level-order lists,
// and a big tree for the speed test.
const py = String.raw;

export const TREE = py`
class Node:                                        #> one spot in the tree
    def __init__(self, val, left=None, right=None):  #> it holds a value and up to two children
        self.val, self.left, self.right = val, left, right  #> remember all three

def build(values):                                 #> turn LeetCode's list into a real tree
    if not values or values[0] is None:            #> an empty list…
        return None                                #> …is an empty tree
    root = Node(values[0])                         #> the first value is the top
    queue, i = [root], 1                           #> nodes waiting for children, next value to use
    while queue and i < len(values):               #> while there are values left
        node = queue.pop(0)                        #> the next node that needs children
        for side in ("left", "right"):             #> its left child, then its right child
            if i < len(values) and values[i] is not None:  #> a real value (not a gap)?
                child = Node(values[i])            #> make the child
                setattr(node, side, child)         #> attach it
                queue.append(child)                #> it will need children too
            i += 1                                 #> move on to the next value
    return root                                    #> the finished tree`;
export const TREE_INPUT = py`
def make_input(n):
    nodes = [Node(i) for i in range(n)]
    for i in range(n):
        if 2 * i + 1 < n: nodes[i].left = nodes[2 * i + 1]
        if 2 * i + 2 < n: nodes[i].right = nodes[2 * i + 2]
    return nodes[0]`;
