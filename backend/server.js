import "dotenv/config";
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';

const app = express();
const port = process.env.PORT || 5000;
const url = process.env.MONGODB_URI;

app.use(cors());
app.use(express.json());

await mongoose.connect(url);
console.log("Connected to MongoDB");


const reportSchema = new mongoose.Schema({
    _id: String,
    title: String,
    description: String,
    category: String,
    priority: String,
    status: String,
    reporterId: String,
    buildingId: String,
    location: String,
    technicianId: String,
    photo: String,
    photoName: String,
    original: {priority: String, status: String},
    activity: {at: Date, text: String},
    rating: Number,
    submittedAt: Date,
    createdAt: Date,
    updatedAt: Date
})

const Report = mongoose.model("reports", reportSchema);




app.get("/Technician/PendingReports", async (req, res) => {
    try {
        const reports = await Report.find({ status: { $in: ["Assigned", "New", "In progress"] } });
        res.json(reports);
    }

    catch (e) { res.status(500).json({ "message": e.message }) }
})



app.put("/Technician/:techId/Report/:id/:choice", async (req, res) => {
  try {
    console.log("PUT route reached", req.params);

    const { techId, id, choice } = req.params;

    const report = await Report.findById(id);

    if (!report) {
      return res.status(404).json({ message: "Report not found" });
    }

    console.log("Before update:", report.status, report.technicianId);

    if (choice === "Accept") {
      report.status = "In progress";
      report.technicianId = techId;
    } else if (choice === "Reject") {
      report.status = "New";
      report.technicianId = null;
    } else {
      return res.status(400).json({ message: "Invalid choice" });
    }

    console.log("Before save:", report.status, report.technicianId);

    await report.save();

    console.log("Report saved successfully");

    res.status(200).json({
      message: "Successfully saved choice",
      report
    });
  } catch (error) {
    console.error("Update error:", error);
    res.status(500).json({ message: error.message });
  }
});

app.get("/Technician/AssignedReports/:techId", async (req, res) => {
    try {
        const techId = req.params.techId;
        const reports = await Report.find({ technicianId: techId })
        res.json(reports);
    }
    catch (e) { res.status(500).json({ "message": e.message }) }
})


app.listen(port, () => {
    console.log(`Server is running on port: ${port}`);
});