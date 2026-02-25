import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/common';
import { ROUTES } from '../constants';

const NotFoundPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="container-custom py-20 text-center">
      <h1 className="text-6xl font-bold text-gray-900 mb-4">404</h1>
      <p className="text-xl text-gray-600 mb-8">Page not found</p>
      <Button onClick={() => navigate(ROUTES.HOME)}>Go Home</Button>
    </div>
  );
};

export default NotFoundPage;
