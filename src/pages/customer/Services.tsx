import { useEffect } from "react";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import CommonButton from "../../components/common/CommonButton";
import ServiceCatalog from "../../components/common/ServiceCatalog";
import { fetchServicesThunk } from "../../redux/serviceSlice";
import type { AppDispatch, RootState } from "../../redux/store";

function Services() {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const services = useSelector((state: RootState) => state.services.services);

  useEffect(() => {
    dispatch(fetchServicesThunk());
  }, [dispatch]);

  return (
    <ServiceCatalog
      services={services}
      renderCardActions={(service) => (
        <CommonButton
          label="Book Now"
          size="small"
          endIcon={<ArrowForwardIcon sx={{ fontSize: 15 }} />}
          sx={{ py: 0.7, px: 2 }}
          onClick={() =>
            navigate("/booking", { state: { service: service.name } })
          }
        />
      )}
    />
  );
}

export default Services;
