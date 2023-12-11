import * as yup from 'yup';
const WeekendSchemma = yup
  .object({
    age: yup.string().required()
  })
  .required();

export default WeekendSchemma;
