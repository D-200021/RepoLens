import mongoose from "mongoose";

const nodeDetailsSchema = new mongoose.Schema({
    gitOwnerName: {
        type: String,
        required: true
    },
    gitRepoName: {
        type: String,
        required: true
    },
    nodeLabel: {
        type: String,
        required: true
    },
    nodeKind: {
        type: String,
        required: true
    },
    nodeExplaination: {
        type: Object,
    },
}, {
    timestamps: true
});

// ⏳ Auto-delete after 2 days
nodeDetailsSchema.index({ createdAt: 1 }, { expireAfterSeconds: 172800 });


const NodeDetails = mongoose.model("NodeDetails", nodeDetailsSchema);

export default NodeDetails;
