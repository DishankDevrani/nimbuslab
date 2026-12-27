import {
  consolidateHosts,
  powerOnHosts
} from "../services/consolidation.service.js";

export const consolidate = async (req, res) => {
  try {
    const result = await consolidateHosts(req.user);
    res.json(result);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const powerOn = async (req, res) => {
  try {
    const result = await powerOnHosts(req.user);
    res.json(result);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};