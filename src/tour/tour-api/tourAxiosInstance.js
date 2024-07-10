import { TOUR_BASE_URL } from '../../constants/ServerEndpoints';
import { createAxiosInstance } from '../../shared/api/AxiosInstance';

const tourBackEnd = createAxiosInstance(TOUR_BASE_URL);
export default tourBackEnd;
