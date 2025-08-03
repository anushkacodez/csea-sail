import React, { useState, useEffect, useRef } from "react";
import ForceGraph2D from "react-force-graph-2d";
import Fuse from "fuse.js";
import rawData from "./batches/batch2022";

function buildGraph(data) {
  const nodes = data.map((d) => ({
    ...d,
    // id: d.id,
    // name: d.name,
    x: Math.random() * 1000,
    y: Math.random() * 1000,
  }));
  const links = data
    .filter((d) => d.mentor)
    .map((d) => ({ source: d.mentor, target: d.id }));
  return { nodes, links };
}

function App() {
  const [graphData, setGraphData] = useState({ nodes: [], links: [] });
  const [selectedNode, setSelectedNode] = useState(null);
  const [searchText, setSearchText] = useState("");
  const fgRef = useRef();

  const fuse = new Fuse(rawData, {
    keys: ["name", "roll"],
    threshold: 0.3,
  });

  useEffect(() => {
    const g = buildGraph(rawData);
    setGraphData(g);
  }, []);

  const handleNodeClick = (node) => {
    console.log("Node clicked:", node);
    setSelectedNode(node);
  };

  const handleSearch = (e) => {
    setSearchText(e.target.value);
    const result = fuse.search(e.target.value);
    if (result.length > 0) {
      const id = result[0].item.id;
      const node = graphData.nodes.find((n) => n.id === id);
      if (node && fgRef.current) {
        fgRef.current.centerAt(node.x, node.y, 1000);
        fgRef.current.zoom(4, 1000);
        handleNodeClick(node);
      }
    }
  };
  console.log("SelectedNode in JSX:", selectedNode);
  return (
    <div className="flex h-screen overflow-hidden">
      <div className="flex-[3] min-w-0">
        <input
          type="text"
          value={searchText}
          onChange={handleSearch}
          placeholder="Search by name or roll"
          className="m-2 p-2 border rounded"
        />
        <ForceGraph2D
          ref={fgRef}
          graphData={graphData}
          onNodeClick={handleNodeClick}
          nodeCanvasObject={(node, ctx, globalScale) => {
            const isSelected = selectedNode?.id === node.id;
            const radius = isSelected ? 10 : 5;

            // Draw node
            ctx.beginPath();
            ctx.arc(node.x, node.y, radius, 0, 2 * Math.PI, false);
            ctx.fillStyle = isSelected ? "#ff5722" : "#888"; // highlighted or default gray
            ctx.fill();

            if (isSelected) {
              ctx.lineWidth = 2;
              ctx.strokeStyle = "#000";
              ctx.stroke();
            }

            // Draw label
            const fontSize = Math.max(10 / globalScale, 5);
            ctx.font = `${fontSize}px Sans-Serif`;
            ctx.textAlign = "center";
            ctx.textBaseline = "top";
            ctx.fillStyle = "white";
            ctx.fillText(node.name, node.x, node.y + radius + 2);
          }}
          linkColor={(link) => {
            // Highlight only if selectedNode is source or target
            if (!selectedNode) return "#ccc";
            return link.source.id === selectedNode.id ||
              link.target.id === selectedNode.id
              ? "#ff5722"
              : "#ccc";
          }}
          linkWidth={(link) => {
            if (!selectedNode) return 1;
            return link.source.id === selectedNode.id ||
              link.target.id === selectedNode.id
              ? 2.5
              : 1;
          }}
        />
      </div>

      <div className="flex-[1] min-w-[250px] max-w-[400px] bg-black-100 border-l p-4 overflow-y-auto">
        {/* <p className="text-black text-xl">Side panel is rendering!</p> */}
        {selectedNode ? (
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-16 h-16 bg-gray-300 rounded-full flex-shrink-0" />
              <div>
                <h2 className="text-xl font-bold">{selectedNode.name}</h2>
                <p className="text-sm text-gray-600">
                  Roll: {selectedNode.roll}
                </p>
                <p className="text-sm text-gray-600">
                  Batch: {selectedNode.batch}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <div>
                <span className="font-semibold">LinkedIn: </span>
                <a
                  href={selectedNode.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="text-blue-600 hover:underline"
                >
                  {selectedNode.linkedin.replace("https://", "")}
                </a>
              </div>
            </div>
            
          </div>
        ) : (
          <p className="text-gray-500">Select a node to see profile.</p>
        )}
      </div>
    </div>
  );
}

export default App;
