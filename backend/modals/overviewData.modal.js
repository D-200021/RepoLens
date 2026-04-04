import mongoose from "mongoose";

const overviewDataSchema = new mongoose.Schema({
    gitOwnerName: {
        type: String,
        required: true
    },
    gitRepoName: {
        type: String,
        required: true
    },
    overviewResponse: {
        type: Object,
    },
}, {
    timestamps: true
});

// ⏳ Auto-delete after 2 days
overviewDataSchema.index({ createdAt: 1 }, { expireAfterSeconds: 172800 });

const OverviewData = mongoose.model("OverviewData", overviewDataSchema);

export default OverviewData;