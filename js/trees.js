class TreeNode {
    constructor(val, id) {
        this.val = val;
        this.id = id;
        this.left = null;
        this.right = null;
        this.x = 0;
        this.y = 0;
    }
}

class TreeVisualizer {
    constructor(svgId, containerId, algoSelect, valInput) {
        this.svg = document.getElementById(svgId);
        this.container = document.getElementById(containerId);
        this.algoSelect = algoSelect;
        this.valInput = valInput;
        
        this.root = null;
        this.nodeCounter = 0;
        this.isRunning = false;
        
        // Configuration
        this.nodeRadius = 20;
        this.levelHeight = 80;
        
        // Handle window resize to re-center tree
        window.addEventListener('resize', () => {
            if (this.root) this.drawTree();
        });
    }

    async sleep(ms = 800) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    clearTree() {
        this.root = null;
        this.nodeCounter = 0;
        this.container.innerHTML = '';
        this.svg.innerHTML = '';
    }

    async insertNode() {
        if (this.isRunning) return;
        const val = parseInt(this.valInput.value);
        if (isNaN(val)) return;
        
        this.isRunning = true;
        
        if (!this.root) {
            this.root = new TreeNode(val, this.nodeCounter++);
            this.drawTree();
        } else {
            await this.insertBST(this.root, val);
        }
        
        // Clear input for convenience
        this.valInput.value = Math.floor(Math.random() * 100);
        this.isRunning = false;
    }

    async insertBST(node, val) {
        // Highlight current node
        const currEl = document.getElementById(`treenode-${node.id}`);
        currEl.classList.add('active');
        await this.sleep(400);
        currEl.classList.remove('active');

        if (val < node.val) {
            if (!node.left) {
                node.left = new TreeNode(val, this.nodeCounter++);
                this.drawTree();
                
                // Highlight edge and new node briefly
                const newEl = document.getElementById(`treenode-${node.left.id}`);
                const edge = document.getElementById(`edge-${node.id}-${node.left.id}`);
                if (edge) edge.classList.add('active-edge');
                newEl.classList.add('glow');
                await this.sleep(400);
                if (edge) edge.classList.remove('active-edge');
            } else {
                await this.insertBST(node.left, val);
            }
        } else {
            if (!node.right) {
                node.right = new TreeNode(val, this.nodeCounter++);
                this.drawTree();
                
                // Highlight edge and new node briefly
                const newEl = document.getElementById(`treenode-${node.right.id}`);
                const edge = document.getElementById(`edge-${node.id}-${node.right.id}`);
                if (edge) edge.classList.add('active-edge');
                newEl.classList.add('glow');
                await this.sleep(400);
                if (edge) edge.classList.remove('active-edge');
            } else {
                await this.insertBST(node.right, val);
            }
        }
    }

    // Positions nodes and updates DOM
    drawTree() {
        if (!this.root) return;
        
        const containerWidth = this.container.parentElement.clientWidth;
        
        // Pass 1: Calculate structural positions recursively
        const computePositions = (node, depth, xPos, xOffset) => {
            if (!node) return;
            
            node.y = 50 + depth * this.levelHeight;
            node.x = xPos;
            
            if (node.left) computePositions(node.left, depth + 1, xPos - xOffset, xOffset / 2);
            if (node.right) computePositions(node.right, depth + 1, xPos + xOffset, xOffset / 2);
        };
        
        computePositions(this.root, 0, containerWidth / 2, containerWidth / 4);
        
        // Render to DOM
        this.container.innerHTML = '';
        this.svg.innerHTML = '';
        this.renderNode(this.root);
    }

    renderNode(node) {
        if (!node) return;
        
        // Render children first so edges go underneath
        if (node.left) {
            this.renderEdge(node, node.left);
            this.renderNode(node.left);
        }
        if (node.right) {
            this.renderEdge(node, node.right);
            this.renderNode(node.right);
        }
        
        // Render node HTML
        const el = document.createElement('div');
        el.className = 'tree-node';
        el.id = `treenode-${node.id}`;
        el.textContent = node.val;
        el.style.left = `${node.x}px`;
        el.style.top = `${node.y}px`;
        
        this.container.appendChild(el);
    }

    renderEdge(parent, child) {
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.id = `edge-${parent.id}-${child.id}`;
        line.setAttribute('x1', parent.x);
        line.setAttribute('y1', parent.y);
        line.setAttribute('x2', child.x);
        line.setAttribute('y2', child.y);
        this.svg.appendChild(line);
    }

    resetStyles() {
        document.querySelectorAll('.tree-node').forEach(n => {
            n.classList.remove('active', 'visited', 'glow');
        });
        document.querySelectorAll('.tree-svg line').forEach(l => {
            l.classList.remove('active-edge');
        });
    }

    async highlightNode(node) {
        const el = document.getElementById(`treenode-${node.id}`);
        el.classList.add('active');
        await this.sleep(500);
        el.classList.remove('active');
        el.classList.add('visited');
    }

    async startTraversal() {
        if (this.isRunning || !this.root) return;
        this.isRunning = true;
        this.resetStyles();
        
        const algo = this.algoSelect.value;
        try {
            switch(algo) {
                case 'inorder': await this.inorder(this.root); break;
                case 'preorder': await this.preorder(this.root); break;
                case 'postorder': await this.postorder(this.root); break;
                case 'bfs': await this.levelOrder(); break;
            }
        } catch(e) { console.error(e); }
        
        this.isRunning = false;
    }

    async inorder(node) {
        if (!node) return;
        
        if (node.left) {
            const edge = document.getElementById(`edge-${node.id}-${node.left.id}`);
            if(edge) edge.classList.add('active-edge');
            await this.sleep(300);
            await this.inorder(node.left);
            if(edge) edge.classList.remove('active-edge');
        }
        
        await this.highlightNode(node);
        
        if (node.right) {
            const edge = document.getElementById(`edge-${node.id}-${node.right.id}`);
            if(edge) edge.classList.add('active-edge');
            await this.sleep(300);
            await this.inorder(node.right);
            if(edge) edge.classList.remove('active-edge');
        }
    }

    async preorder(node) {
        if (!node) return;
        
        await this.highlightNode(node);
        
        if (node.left) {
            const edge = document.getElementById(`edge-${node.id}-${node.left.id}`);
            if(edge) edge.classList.add('active-edge');
            await this.sleep(300);
            await this.preorder(node.left);
            if(edge) edge.classList.remove('active-edge');
        }
        
        if (node.right) {
            const edge = document.getElementById(`edge-${node.id}-${node.right.id}`);
            if(edge) edge.classList.add('active-edge');
            await this.sleep(300);
            await this.preorder(node.right);
            if(edge) edge.classList.remove('active-edge');
        }
    }

    async postorder(node) {
        if (!node) return;
        
        if (node.left) {
            const edge = document.getElementById(`edge-${node.id}-${node.left.id}`);
            if(edge) edge.classList.add('active-edge');
            await this.sleep(300);
            await this.postorder(node.left);
            if(edge) edge.classList.remove('active-edge');
        }
        
        if (node.right) {
            const edge = document.getElementById(`edge-${node.id}-${node.right.id}`);
            if(edge) edge.classList.add('active-edge');
            await this.sleep(300);
            await this.postorder(node.right);
            if(edge) edge.classList.remove('active-edge');
        }
        
        await this.highlightNode(node);
    }

    async levelOrder() {
        const queue = [this.root];
        
        while (queue.length > 0) {
            const node = queue.shift();
            await this.highlightNode(node);
            
            if (node.left) {
                const edge = document.getElementById(`edge-${node.id}-${node.left.id}`);
                if (edge) edge.classList.add('active-edge');
                queue.push(node.left);
            }
            if (node.right) {
                const edge = document.getElementById(`edge-${node.id}-${node.right.id}`);
                if (edge) edge.classList.add('active-edge');
                queue.push(node.right);
            }
            
            await this.sleep(200); // Small delay between checking levels
        }
    }
}

// Export to window
window.TreeVisualizer = TreeVisualizer;
