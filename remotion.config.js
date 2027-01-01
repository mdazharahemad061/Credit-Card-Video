const {Config} = require('@remotion/cli/config');
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(95);
Config.setCrf(17);
Config.setOverwriteOutput(true);
Config.setConcurrency(1);   // easy on an 8 GB PC
