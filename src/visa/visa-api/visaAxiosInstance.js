import { VISA_BASE_URL } from '../../constants/ServerEndpoints';
import { createAxiosInstance } from '../../shared/api/AxiosInstance';

const visaBackEnd = createAxiosInstance(VISA_BASE_URL);

export default visaBackEnd;
