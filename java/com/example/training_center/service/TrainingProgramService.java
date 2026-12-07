package com.example.training_center.service;

import com.example.training_center.entity.TrainingProgram;

import java.util.List;

public interface TrainingProgramService {

    TrainingProgram create(TrainingProgram program);

    List<TrainingProgram> findAll();

    TrainingProgram findById(Long id);

    TrainingProgram update(Long id, TrainingProgram program);

    void delete(Long id);

    class ProgramNotFoundException extends RuntimeException {
        public ProgramNotFoundException(Long id) {
            super("Training program with ID " + id + " was not found");
        }
    }

    class DuplicateProgramException extends RuntimeException {
        public DuplicateProgramException(String programName, String technology) {
            super("A training program named '" + programName
                    + "' already exists for technology '" + technology + "'");
        }
    }
}
