import User from '../models/User.js';

export const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User profile not found.',
      });
    }

    return res.status(200).json({
      success: true,
      data: { user },
    });
  } catch (err) {
    next(err);
  }
};

export const updateMe = async (req, res, next) => {
  try {
    const forbiddenFields = ['role', 'status', 'points', 'virtualCash', 'password'];
    for (const field of forbiddenFields) {
      if (req.body[field] !== undefined) {
        return res.status(400).json({
          success: false,
          message: `Modifying protected field '${field}' via profile update is strictly forbidden.`,
        });
      }
    }

    const { name, schoolOrCollege, district, preferredLanguage, bio, avatarTheme } = req.body;
    const updates = {};

    if (name !== undefined) updates.name = name.trim();
    if (schoolOrCollege !== undefined) updates.schoolOrCollege = schoolOrCollege.trim();
    if (district !== undefined) updates.district = district.trim();
    if (preferredLanguage !== undefined) {
      if (!['te', 'en'].includes(preferredLanguage)) {
        return res.status(400).json({
          success: false,
          message: "Preferred language must be either 'te' (Telugu) or 'en' (English).",
        });
      }
      updates.preferredLanguage = preferredLanguage;
    }
    if (avatarTheme !== undefined) {
      if (!['forest', 'sunrise', 'river', 'orchid'].includes(avatarTheme)) {
        return res.status(400).json({
          success: false,
          message: "Avatar theme must be one of 'forest', 'sunrise', 'river', or 'orchid'.",
        });
      }
      updates.avatarTheme = avatarTheme;
    }
    if (bio !== undefined) updates.bio = bio.trim();

    const updatedUser = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    });

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: { user: updatedUser },
    });
  } catch (err) {
    next(err);
  }
};
