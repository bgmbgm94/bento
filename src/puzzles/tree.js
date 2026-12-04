// Puzzles at the “tree” station (see src/puzzles.js for the format; scripts/check-puzzles.mjs runs them in real Python).
import { TREE, TREE_INPUT } from './tree-helpers.js';

const py = String.raw;

export default [
  {
    id: 'depth',
    st: 'tree',
    tier: 'warm',
    title: 'How deep is the tree?',
    lc: [104, 'maximum-depth-of-binary-tree'],
    hook: 'Count the levels of a tree.',
    md: 'Return how many levels the tree has: the number of nodes on the longest path from the top down to a leaf. LeetCode sends the tree as a list, row by row, with `None` for gaps; `build` turns it into a real tree for you.',
    fn: 'check',
    startWorks: false,
    start: py`
def max_depth(root):                        #> take the top of a tree
    if root is None:                        #> an empty tree…
        return 0                            #> …has no levels
    # TODO: this only counts the top. Look inside the children!
    return 1                                #> one level (for now)`,
    fast: py`
def max_depth(root):                        #> take the top of a tree
    if root is None:                        #> an empty tree…
        return 0                            #> …has no levels
    return 1 + max(max_depth(root.left), max_depth(root.right))  #> this level, plus the deeper side`,
    helpers:
      TREE +
      py`

def check(values):                          #> how the tests call your code
    return max_depth(build(values))         #> build the tree, then measure it`,
    demo: py`
tree = build([3, 9, 20, None, None, 15, 7]) #> a small tree
show(tree, "tree")                          #> draw it
print(max_depth(tree))                      #> 3 levels`,
    tests: [
      [[[3, 9, 20, null, null, 15, 7]], 3],
      [[[1, null, 2]], 2],
      [[[]], 0],
      [[[1]], 1],
    ],
    gremlins: [
      ['a long chain down the left', [[1, 2, null, 3, null, 4]], 4],
      ['a full tree', [[1, 2, 3, 4, 5, 6, 7]], 3],
      ['a single zero', [[0]], 1],
    ],
    setup: TREE_INPUT,
    call: 'max_depth(make_input(n))',
    target: 'O(n)',
    big: 10000,
    hints: [
      'A tree is a node with two smaller trees hanging off it. If you knew how deep each smaller tree was, could you answer?',
      'The depth is 1 (this node) plus the depth of the deeper child.',
      '`return 1 + max(max_depth(root.left), max_depth(root.right))`',
    ],
    scale: {
      text: 'Trees are everywhere: the folders on your Mac, the web page you’re reading (the DOM), and Git, which stores your whole project as a tree of fingerprints (a Merkle tree).',
      idea: 'merkle',
    },
  },
  {
    id: 'invert',
    st: 'tree',
    tier: 'classic',
    title: 'Flip the tree',
    lc: [226, 'invert-binary-tree'],
    hook: 'Mirror a tree: every left becomes right.',
    md: 'Mirror the tree: every node’s left and right children swap places, all the way down. Return the top of the flipped tree.',
    fun: 'In 2015 the author of Homebrew (the tool most Mac developers use to install software) tweeted that Google turned him down after he couldn’t invert a binary tree on a whiteboard. It became the most famous interview puzzle on the internet.',
    fn: 'check',
    startWorks: false,
    start: py`
def invert(root):                           #> take the top of a tree
    if root is None:                        #> nothing here?
        return None                         #> nothing to flip
    # TODO: swap root.left and root.right, and flip each side too
    return root                             #> hand back the top`,
    fast: py`
def invert(root):                           #> take the top of a tree
    if root is None:                        #> nothing here?
        return None                         #> nothing to flip
    root.left, root.right = invert(root.right), invert(root.left)  #> flip both sides, then swap them
    return root                             #> hand back the top`,
    helpers:
      TREE +
      py`

def to_list(root):                          #> turn a tree back into LeetCode's list
    out, queue = [], [root]                 #> the list so far; nodes to visit, row by row
    while queue:                            #> while there are nodes to visit
        node = queue.pop(0)                 #> the next one
        if node is None:                    #> a gap
            out.append(None)                #> write None
            continue                        #> nothing below a gap
        out.append(node.val)                #> write its value
        queue.append(node.left)             #> visit its left child later
        queue.append(node.right)            #> and its right child
    while out and out[-1] is None:          #> drop the gaps at the very end
        out.pop()                           #> LeetCode leaves them out
    return out                              #> the list

def check(values):                          #> how the tests call your code
    return to_list(invert(build(values)))   #> build, flip, and read the tree back`,
    demo: py`
tree = build([4, 2, 7, 1, 3, 6, 9])         #> a small tree
show(tree, "before")                        #> draw it
show(invert(tree), "flipped")               #> and mirrored`,
    tests: [
      [[[4, 2, 7, 1, 3, 6, 9]], [4, 7, 2, 9, 6, 3, 1]],
      [[[2, 1, 3]], [2, 3, 1]],
      [[[]], []],
      [[[1, 2]], [1, null, 2]],
    ],
    gremlins: [
      ['a single node', [[1]], [1]],
      ['only a right child', [[1, null, 2]], [1, 2]],
      ['a chain down the left', [[5, 4, null, 3]], [5, null, 4, null, 3]],
    ],
    setup: TREE_INPUT,
    call: 'invert(make_input(n))',
    target: 'O(n)',
    big: 10000,
    hints: [
      'Flipping a tree means flipping its left part, flipping its right part, and swapping them.',
      'That’s recursion: `invert` the children first, then swap.',
      '`root.left, root.right = invert(root.right), invert(root.left)`, then `return root`.',
    ],
    scale: {
      text: 'Trees hold huge things: a browser page can have tens of thousands of nodes, and a file system millions. Walking them once (O(n)) is the most any of these jobs should cost.',
    },
  },
  {
    id: 'lca',
    st: 'tree',
    tier: 'boss',
    title: 'Lowest common ancestor',
    lc: [235, 'lowest-common-ancestor-of-a-binary-search-tree'],
    hook: 'In a search tree, find where two values’ paths split.',
    md: 'In a **binary search tree**, everything on a node’s left is smaller and everything on its right is bigger. Return the value of the lowest node that has both `p` and `q` underneath it (a node counts as being under itself). Use the ordering!',
    fn: 'check',
    startWorks: true,
    start: py`
def path_to(root, target):                  #> find the way from the top down to target
    if root is None:                        #> fell off the tree
        return None                         #> not down here
    if root.val == target:                  #> found it
        return [root]                       #> the path is just this node
    for child in (root.left, root.right):   #> otherwise search both sides (ignoring the order)
        p = path_to(child, target)          #> look down this side
        if p:                               #> found down there?
            return [root] + p               #> add this node to the front
    return None                             #> not anywhere below

def lowest_common(root, p, q):              #> take a tree and two values
    a, b = path_to(root, p), path_to(root, q)  #> both paths from the top
    last = None                             #> the last node both paths share
    for x, y in zip(a, b):                  #> walk down both paths together
        if x is not y:                      #> they split here
            break                           #> stop
        last = x                            #> still the same node
    return last.val                         #> the lowest shared node`,
    fast: py`
def lowest_common(root, p, q):              #> take a tree and two values
    node = root                             #> start at the top
    while node:                             #> walk down
        if p < node.val and q < node.val:   #> both smaller?
            node = node.left                #> they're both on the left
        elif p > node.val and q > node.val: #> both bigger?
            node = node.right               #> they're both on the right
        else:                               #> they split here (or one of them is here)
            return node.val                 #> this is the lowest common ancestor`,
    helpers:
      TREE +
      py`

def check(values, p, q):                    #> how the tests call your code
    return lowest_common(build(values), p, q)  #> build the tree, then search it`,
    demo: py`
tree = build([6, 2, 8, 0, 4, 7, 9, None, None, 3, 5])  #> a search tree
show(tree, "tree")                          #> draw it
print(lowest_common(tree, 3, 5))            #> 4`,
    tests: [
      [[[6, 2, 8, 0, 4, 7, 9, null, null, 3, 5], 2, 8], 6],
      [[[6, 2, 8, 0, 4, 7, 9, null, null, 3, 5], 2, 4], 2],
      [[[2, 1], 2, 1], 2],
      [[[6, 2, 8, 0, 4, 7, 9, null, null, 3, 5], 3, 5], 4],
    ],
    gremlins: [
      ['both on the right', [[6, 2, 8, 0, 4, 7, 9, null, null, 3, 5], 7, 9], 8],
      ['far apart on one side', [[6, 2, 8, 0, 4, 7, 9, null, null, 3, 5], 0, 5], 2],
      ['opposite corners', [[5, 3, 8, 1, 4, 7, 9], 1, 9], 5],
    ],
    setup: py`
def make_input(n):
    def grow(lo, hi):
        if lo > hi: return None
        mid = (lo + hi) // 2
        return Node(mid, grow(lo, mid - 1), grow(mid + 1, hi))
    return grow(0, n - 1), n - 1, n - 2`,
    call: 'lowest_common(*make_input(n))',
    target: 'O(log n)',
    big: 100000,
    hints: [
      'The obvious way searches the whole tree as if it had no order. But the order tells you which way to go.',
      'If both values are smaller than this node, the answer must be on the left. Both bigger: on the right.',
      'Walk down from the top: go left while both are smaller, right while both are bigger, and stop when they split.',
    ],
    scale: {
      text: 'Databases store their indexes as search trees (B-trees) with hundreds of children per node, so finding one row among a billion takes about four steps down the tree.',
      real: {
        label: 'SQLite’s B-tree',
        url: 'https://github.com/sqlite/sqlite/blob/master/src/btree.c',
      },
    },
  },
];
