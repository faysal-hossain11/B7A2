export const sendSuccessResponse = (res: any, statusCode: number, message: string, data?: any) => {
  res.status(statusCode).json({
    success: true,
    message,
    ...(data !== undefined && { data }),
  });
};

export const sendErrorResponse = (res: any, statusCode: number, message: string, errors?: any) => {
  res.status(statusCode).json({
    success: false,
    message,
    ...(errors !== undefined && { errors }),
  });
};
