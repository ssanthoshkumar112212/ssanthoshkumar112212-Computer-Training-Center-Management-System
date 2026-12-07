package com.example.training_center.repository;

import com.example.training_center.entity.TrainingProgram;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TrainingProgramRepository extends JpaRepository<TrainingProgram, Long> {

    List<TrainingProgram> findAllByProgramNameIgnoreCaseAndTechnologyIgnoreCase(
            String programName,
            String technology
    );
}
