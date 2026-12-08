import { useNavigate } from 'react-router-dom';
import AuthBottomSheet from '../components/AuthBottomSheet';

export default function Register() {
  const navigate = useNavigate();

  return (
    <AuthBottomSheet
      isOpen={true}
      dismissible={true}
      onClose={() => navigate('/')}
    />
  );
}
