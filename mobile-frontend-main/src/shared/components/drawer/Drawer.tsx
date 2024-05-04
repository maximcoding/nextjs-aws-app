import { BottomSheetModal, BottomSheetModalProps } from '@gorhom/bottom-sheet';
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import Backdrop from './Backdrop';

type CustomBottomSheetModalProps = Omit<BottomSheetModalProps, 'snapPoints'>;

interface DrawerProps extends CustomBottomSheetModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  snapPoints?: Array<number | string>;
}

const Drawer = ({ isOpen, onClose, children, ...rest }: DrawerProps) => {
  const bottomSheetModalRef = useRef<BottomSheetModal>(null);

  const [currentSnapPointIndex, setCurrentSnapPointIndex] =
    useState<number>(-1);

  const snapPoints = useMemo(() => [280], []);

  useEffect(() => {
    if (isOpen && currentSnapPointIndex === -1) {
      bottomSheetModalRef.current?.present();
    } else if (!isOpen && currentSnapPointIndex !== -1) {
      setCurrentSnapPointIndex(-1);
      bottomSheetModalRef.current?.dismiss();
    }
  }, [isOpen, currentSnapPointIndex, bottomSheetModalRef]);

  const handleSheetChanges = useCallback(
    (index: number) => {
      if (index === -1) {
        onClose();
      }
      setCurrentSnapPointIndex(index);
    },
    [onClose]
  );

  return (
    <BottomSheetModal
      ref={bottomSheetModalRef}
      index={0}
      onChange={handleSheetChanges}
      backdropComponent={Backdrop}
      {...rest}
      snapPoints={snapPoints}
    >
      {children}
    </BottomSheetModal>
  );
};

export default Drawer;
