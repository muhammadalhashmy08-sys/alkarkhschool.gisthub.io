const Submission = require('../models/Submission');
const Assignment = require('../models/Assignment');

// @route   POST /api/submissions
// @access  Private/Student
const submitAssignment = async (req, res, next) => {
  try {
    const { assignmentId } = req.body;

    const assignment = await Assignment.findById(assignmentId);
    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: 'Assignment not found',
      });
    }

    // Check if already submitted
    const existingSubmission = await Submission.findOne({
      assignment: assignmentId,
      student: req.user.id,
    });

    if (existingSubmission) {
      // Update existing submission
      existingSubmission.content = req.body.content;
      existingSubmission.attachments = req.body.attachments || [];
      existingSubmission.submittedAt = new Date();
      await existingSubmission.save();
      return res.status(200).json({
        success: true,
        message: 'Assignment submitted successfully',
        submission: existingSubmission,
      });
    }

    const submission = new Submission({
      assignment: assignmentId,
      student: req.user.id,
      content: req.body.content,
      attachments: req.body.attachments || [],
    });

    await submission.save();
    await assignment.updateOne({
      $push: { submissions: submission._id },
    });

    res.status(201).json({
      success: true,
      message: 'Assignment submitted successfully',
      submission,
    });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/submissions/:assignmentId
// @access  Private/Teacher,Admin
const getSubmissions = async (req, res, next) => {
  try {
    const submissions = await Submission.find({
      assignment: req.params.assignmentId,
    })
      .populate('student', 'firstName lastName email')
      .populate('assignment', 'title');

    res.status(200).json({
      success: true,
      count: submissions.length,
      submissions,
    });
  } catch (error) {
    next(error);
  }
};

// @route   PUT /api/submissions/:id/grade
// @access  Private/Teacher,Admin
const gradeSubmission = async (req, res, next) => {
  try {
    const { score, feedback } = req.body;

    const submission = await Submission.findById(req.params.id);
    if (!submission) {
      return res.status(404).json({
        success: false,
        message: 'Submission not found',
      });
    }

    submission.score = score;
    submission.feedback = feedback;
    submission.gradedAt = new Date();
    submission.gradedBy = req.user.id;

    await submission.save();

    res.status(200).json({
      success: true,
      message: 'Submission graded successfully',
      submission,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  submitAssignment,
  getSubmissions,
  gradeSubmission,
};
