import mongoose from "mongoose";

const diagramSchema = new mongoose.Schema({
    gitOwnerName: {
        type: String,
        required: true
    },
    gitRepoName: {
        type: String,
        required: true
    },
    diagramResponse: {
        type: Object,
    },
}, {
    timestamps: true
});

// ⏳ Auto-delete after 2 days
diagramSchema.index({ createdAt: 1 }, { expireAfterSeconds: 172800 });

const Diagram = mongoose.model("Diagram", diagramSchema);
export default Diagram;