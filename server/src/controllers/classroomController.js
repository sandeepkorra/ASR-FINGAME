import mongoose from 'mongoose';
import Classroom from '../models/Classroom.js';
import Assignment from '../models/Assignment.js';
import Scenario from '../models/Scenario.js';
import User from '../models/User.js';

// Helper to generate 6-character unique join code
const generateUniqueCode = async () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  for (let attempt = 0; attempt < 10; attempt++) {
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    const existing = await Classroom.findOne({ joinCode: code });
    if (!existing) return code;
  }
  return 'ASR' + Math.floor(100 + Math.random() * 900);
};

/**
 * POST /api/v1/classrooms
 * Create a new classroom (Teachers and Admins only)
 */
export const createClassroom = async (req, res, next) => {
  try {
    const { name, section, school, description } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Classroom name is required.',
      });
    }

    const joinCode = await generateUniqueCode();

    const classroom = await Classroom.create({
      name: name.trim(),
      section: section ? section.trim() : 'A',
      school: school ? school.trim() : req.user.schoolOrCollege || 'ITDA Secondary School, ASR District',
      description: description ? description.trim() : '',
      teacher: req.user._id,
      joinCode,
      students: [],
    });

    return res.status(201).json({
      success: true,
      message: 'Classroom created successfully',
      data: { classroom },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/v1/classrooms/:id
 * Retrieve classroom details (Permitted members: Teacher owner, enrolled student, Admin)
 */
export const getClassroomById = async (req, res, next) => {
  try {
    const { id } = req.params;

    let classroom;
    if (mongoose.Types.ObjectId.isValid(id)) {
      classroom = await Classroom.findById(id).populate('teacher', 'name email schoolOrCollege');
    } else {
      classroom = await Classroom.findOne({ joinCode: id.toUpperCase() }).populate('teacher', 'name email schoolOrCollege');
    }

    if (!classroom) {
      return res.status(404).json({
        success: false,
        message: 'Classroom not found.',
      });
    }

    // Authorization check
    const isTeacherOwner = classroom.teacher._id.toString() === req.user._id.toString();
    const isEnrolledStudent = classroom.students.some((s) => s.toString() === req.user._id.toString());
    const isAdmin = req.user.role === 'admin';

    if (!isTeacherOwner && !isEnrolledStudent && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You do not have permission to access this classroom.',
      });
    }

    const assignmentsCount = await Assignment.countDocuments({ classroom: classroom._id });

    return res.status(200).json({
      success: true,
      data: {
        classroom: {
          _id: classroom._id,
          name: classroom.name,
          section: classroom.section,
          school: classroom.school,
          description: classroom.description,
          joinCode: classroom.joinCode,
          teacher: classroom.teacher,
          studentCount: classroom.students.length,
          assignmentsCount,
          status: classroom.status,
          createdAt: classroom.createdAt,
        },
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/v1/classrooms/:id/join
 * Student joins classroom using classroom ID or join code
 */
export const joinClassroom = async (req, res, next) => {
  try {
    if (req.user.role !== 'student') {
      return res.status(400).json({
        success: false,
        message: 'Only students can enroll in classrooms.',
      });
    }

    const { id } = req.params;
    const { joinCode } = req.body;

    let classroom = null;

    // Search by joinCode from body or param first
    const codeToSearch = joinCode || (id && id.length === 6 ? id : null);
    if (codeToSearch) {
      classroom = await Classroom.findOne({ joinCode: codeToSearch.toUpperCase() });
    }

    if (!classroom && mongoose.Types.ObjectId.isValid(id)) {
      classroom = await Classroom.findById(id);
      if (classroom && joinCode && classroom.joinCode !== joinCode.toUpperCase()) {
        return res.status(400).json({
          success: false,
          message: 'Invalid classroom join code provided.',
        });
      }
    }

    if (!classroom) {
      return res.status(404).json({
        success: false,
        message: 'Classroom not found or invalid join code.',
      });
    }

    if (classroom.status === 'archived') {
      return res.status(400).json({
        success: false,
        message: 'Cannot join an archived classroom.',
      });
    }

    // Check duplicate enrollment
    const isAlreadyEnrolled = classroom.students.some((s) => s.toString() === req.user._id.toString());
    if (isAlreadyEnrolled) {
      return res.status(400).json({
        success: false,
        message: 'Student is already enrolled in this classroom.',
      });
    }

    classroom.students.push(req.user._id);
    await classroom.save();

    // Auto-enroll student into active assignment submissions
    await Assignment.updateMany(
      { classroom: classroom._id, 'submissions.student': { $ne: req.user._id } },
      { $push: { submissions: { student: req.user._id, status: 'pending', score: 0 } } }
    );

    return res.status(200).json({
      success: true,
      message: 'Successfully enrolled in classroom',
      data: {
        classroom: {
          _id: classroom._id,
          name: classroom.name,
          section: classroom.section,
          school: classroom.school,
          studentCount: classroom.students.length,
        },
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/v1/classrooms/:id/students
 * List enrolled students (Classroom Teacher Owner or Admin only)
 */
export const getClassroomStudents = async (req, res, next) => {
  try {
    const { id } = req.params;
    const classroom = await Classroom.findById(id).populate('students', 'name username email schoolOrCollege points virtualCash status');

    if (!classroom) {
      return res.status(404).json({
        success: false,
        message: 'Classroom not found.',
      });
    }

    const isTeacherOwner = classroom.teacher.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isTeacherOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: Access restricted to the classroom teacher owner or administrator.',
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        classroomId: classroom._id,
        classroomName: classroom.name,
        count: classroom.students.length,
        students: classroom.students,
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/v1/classrooms/:id/assignments
 * Create an assignment for classroom students (Teacher Owner or Admin only)
 */
export const createAssignment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const classroom = await Classroom.findById(id);

    if (!classroom) {
      return res.status(404).json({
        success: false,
        message: 'Classroom not found.',
      });
    }

    const isTeacherOwner = classroom.teacher.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isTeacherOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: Only the classroom teacher owner can create assignments.',
      });
    }

    const { title, description, type, scenarioId, dueDate, rewardPoints } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Assignment title is required.',
      });
    }

    const validTypes = ['scenario', 'simulation', 'budget_challenge', 'quiz'];
    const assignmentType = type && validTypes.includes(type) ? type : 'scenario';

    let resolvedScenario = null;
    if (scenarioId) {
      resolvedScenario = mongoose.Types.ObjectId.isValid(scenarioId)
        ? await Scenario.findById(scenarioId)
        : await Scenario.findOne({ scenarioId });

      if (!resolvedScenario) {
        return res.status(404).json({
          success: false,
          message: 'Referenced scenario not found.',
        });
      }

      if (!resolvedScenario.isPublished && resolvedScenario.status !== 'published') {
        return res.status(400).json({
          success: false,
          message: 'Cannot assign an unpublished draft scenario. Please publish it first.',
        });
      }
    }

    const points = Number(rewardPoints) >= 0 && Number(rewardPoints) <= 500 ? Number(rewardPoints) : 50;

    // Initialize submissions for all enrolled students
    const submissions = classroom.students.map((studentId) => ({
      student: studentId,
      status: 'pending',
      score: 0,
    }));

    const assignment = await Assignment.create({
      classroom: classroom._id,
      teacher: req.user._id,
      title: title.trim(),
      description: description ? description.trim() : '',
      type: assignmentType,
      scenario: resolvedScenario ? resolvedScenario._id : null,
      dueDate: dueDate ? new Date(dueDate) : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      rewardPoints: points,
      submissions,
    });

    return res.status(201).json({
      success: true,
      message: 'Assignment created successfully',
      data: { assignment },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/v1/classrooms/:id/progress
 * Monitor student assignment and learning progress (Teacher owner, enrolled student, Admin)
 */
export const getClassroomProgress = async (req, res, next) => {
  try {
    const { id } = req.params;
    const classroom = await Classroom.findById(id).populate('students', 'name username points virtualCash');

    if (!classroom) {
      return res.status(404).json({
        success: false,
        message: 'Classroom not found.',
      });
    }

    const isTeacherOwner = classroom.teacher.toString() === req.user._id.toString();
    const isEnrolledStudent = classroom.students.some((s) => s._id.toString() === req.user._id.toString());
    const isAdmin = req.user.role === 'admin';

    if (!isTeacherOwner && !isEnrolledStudent && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You do not have permission to view progress for this classroom.',
      });
    }

    const assignments = await Assignment.find({ classroom: classroom._id });

    // If teacher or admin: provide cohort-wide aggregated progress analytics
    if (isTeacherOwner || isAdmin) {
      const totalAssignments = assignments.length;
      const totalStudents = classroom.students.length;
      let totalCompletedSubmissions = 0;
      let totalPossibleSubmissions = totalAssignments * totalStudents;

      const studentProgressMap = classroom.students.map((student) => {
        let completedCount = 0;
        let totalScore = 0;

        assignments.forEach((assignment) => {
          const sub = assignment.submissions.find(
            (s) => s.student.toString() === student._id.toString()
          );
          if (sub && sub.status === 'completed') {
            completedCount++;
            totalScore += sub.score || 0;
            totalCompletedSubmissions++;
          }
        });

        const completionRate = totalAssignments > 0 ? Math.round((completedCount / totalAssignments) * 100) : 0;

        return {
          studentId: student._id,
          name: student.name,
          username: student.username,
          completedAssignments: completedCount,
          totalAssignments,
          completionRate,
          scoreEarned: totalScore,
          virtualCash: student.virtualCash,
        };
      });

      const overallCompletionRate =
        totalPossibleSubmissions > 0
          ? Math.round((totalCompletedSubmissions / totalPossibleSubmissions) * 100)
          : 0;

      return res.status(200).json({
        success: true,
        data: {
          classroomId: classroom._id,
          classroomName: classroom.name,
          totalStudents,
          totalAssignments,
          overallCompletionRate,
          studentProgress: studentProgressMap,
        },
      });
    }

    // If student: return only their personal assignments & status (respecting privacy)
    const myAssignments = assignments.map((assignment) => {
      const mySub = assignment.submissions.find(
        (s) => s.student.toString() === req.user._id.toString()
      );
      return {
        assignmentId: assignment._id,
        title: assignment.title,
        description: assignment.description,
        type: assignment.type,
        dueDate: assignment.dueDate,
        rewardPoints: assignment.rewardPoints,
        myStatus: mySub ? mySub.status : 'pending',
        scoreEarned: mySub ? mySub.score : 0,
        completedAt: mySub ? mySub.completedAt : null,
      };
    });

    const completedCount = myAssignments.filter((a) => a.myStatus === 'completed').length;
    const personalCompletionRate =
      myAssignments.length > 0 ? Math.round((completedCount / myAssignments.length) * 100) : 0;

    return res.status(200).json({
      success: true,
      data: {
        classroomId: classroom._id,
        classroomName: classroom.name,
        totalAssignments: myAssignments.length,
        completedAssignments: completedCount,
        personalCompletionRate,
        assignments: myAssignments,
      },
    });
  } catch (err) {
    next(err);
  }
};
